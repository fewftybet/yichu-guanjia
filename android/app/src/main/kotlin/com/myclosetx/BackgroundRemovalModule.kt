package com.myclosetx

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.os.Build
import android.util.Base64
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.ByteArrayOutputStream
import java.nio.FloatBuffer
import java.util.concurrent.Executors
import kotlin.math.max
import kotlin.math.roundToInt

/**
 * Offline garment background removal using the U2NetP ONNX model
 * (models/u2netp.onnx) with ONNX Runtime. Runs on a dedicated background
 * thread; images are passed and returned as raw base64. The result is stored
 * as lossy WebP (keeping the alpha channel) with the longest edge capped at
 * 480px so persisted images stay small.
 */
class BackgroundRemovalModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private val executor = Executors.newSingleThreadExecutor()
  private val inputSize = 320
  private val outputMaxDim = 480
  private val webpQuality = 72
  private val mean = floatArrayOf(0.485f, 0.456f, 0.406f)
  private val std = floatArrayOf(0.229f, 0.224f, 0.225f)

  @Volatile private var session: OrtSession? = null
  @Volatile private var inputName: String = "input.1"
  @Volatile private var outputName: String = "1959"

  override fun getName(): String = "BackgroundRemoval"

  private fun ensureSession(): OrtSession {
    session?.let { return it }
    synchronized(this) {
      session?.let { return it }
      val env = OrtEnvironment.getEnvironment()
      val modelBytes = reactApplicationContext.assets
        .open("models/u2netp.onnx")
        .use { it.readBytes() }
      val options = OrtSession.SessionOptions()
      options.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT)
      options.setIntraOpNumThreads(2)
      val created = env.createSession(modelBytes, options)
      inputName = created.inputNames.first()
      outputName = created.outputNames.first()
      session = created
      return created
    }
  }

  @ReactMethod
  fun removeBackground(base64Image: String, promise: Promise) {
    executor.execute {
      try {
        promise.resolve(processImage(base64Image))
      } catch (t: Throwable) {
        promise.reject("E_BG_REMOVAL", t.message ?: "Background removal failed", t)
      }
    }
  }

  @Suppress("DEPRECATION")
  private fun processImage(base64Image: String): String {
    val clean = base64Image.substringAfter("base64,")
    val bytes = Base64.decode(clean, Base64.DEFAULT)
    val src = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
      ?: throw IllegalStateException("Unable to decode image")
    val width = src.width
    val height = src.height
    if (width <= 0 || height <= 0) {
      throw IllegalStateException("Empty image")
    }

    // Preprocess: 320x320 RGB, ImageNet mean/std, NCHW.
    val resized = Bitmap.createScaledBitmap(src, inputSize, inputSize, true)
    val pixels = IntArray(inputSize * inputSize)
    resized.getPixels(pixels, 0, inputSize, 0, 0, inputSize, inputSize)
    val planeSize = inputSize * inputSize
    val inputBuffer = FloatBuffer.allocate(3 * planeSize)
    for (c in 0 until 3) {
      val offset = c * planeSize
      val meanC = mean[c]
      val stdC = std[c]
      for (i in 0 until planeSize) {
        val p = pixels[i]
        val v = when (c) {
          0 -> (p shr 16) and 0xFF
          1 -> (p shr 8) and 0xFF
          else -> p and 0xFF
        }
        inputBuffer.put(offset + i, (v / 255.0f - meanC) / stdC)
      }
    }
    inputBuffer.rewind()

    val ortSession = ensureSession()
    val env = OrtEnvironment.getEnvironment()
    val inputTensor = OnnxTensor.createTensor(
      env,
      inputBuffer,
      longArrayOf(1, 3, inputSize.toLong(), inputSize.toLong())
    )
    var result: OrtSession.Result? = null
    try {
      result = ortSession.run(mapOf(inputName to inputTensor))
      val outputTensor = result.get(0) as OnnxTensor
      val mask = FloatArray(planeSize)
      outputTensor.floatBuffer.get(mask)

      var minV = Float.MAX_VALUE
      var maxV = -Float.MAX_VALUE
      for (v in mask) {
        if (v < minV) minV = v
        if (v > maxV) maxV = v
      }
      val range = if ((maxV - minV) > 1e-8f) (maxV - minV) else 1f

      val maskPixels = IntArray(planeSize)
      for (i in 0 until planeSize) {
        val a = (((mask[i] - minV) / range).coerceIn(0f, 1f) * 255f).toInt()
        maskPixels[i] = Color.rgb(a, a, a)
      }
      val maskBitmap = Bitmap.createBitmap(inputSize, inputSize, Bitmap.Config.ARGB_8888)
      maskBitmap.setPixels(maskPixels, 0, inputSize, 0, 0, inputSize, inputSize)
      val scaledMask = Bitmap.createScaledBitmap(maskBitmap, width, height, true)

      // Apply the soft mask as alpha on the original photo.
      val outPixels = IntArray(width * height)
      src.getPixels(outPixels, 0, width, 0, 0, width, height)
      val maskPixelsFull = IntArray(width * height)
      scaledMask.getPixels(maskPixelsFull, 0, width, 0, 0, width, height)
      for (i in outPixels.indices) {
        val a = maskPixelsFull[i] and 0xFF
        outPixels[i] = (a shl 24) or (outPixels[i] and 0x00FFFFFF)
      }
      val outBitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
      outBitmap.setPixels(outPixels, 0, width, 0, 0, width, height)

      // Compress: keep alpha, cap the longest edge and encode as lossy WebP.
      val longest = max(width, height)
      val scale = if (longest > outputMaxDim) outputMaxDim.toFloat() / longest else 1f
      val finalBitmap = if (scale < 1f) {
        Bitmap.createScaledBitmap(
          outBitmap,
          max(1, (width * scale).roundToInt()),
          max(1, (height * scale).roundToInt()),
          true
        )
      } else {
        outBitmap
      }
      val stream = ByteArrayOutputStream()
      val format = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        Bitmap.CompressFormat.WEBP_LOSSY
      } else {
        Bitmap.CompressFormat.WEBP
      }
      finalBitmap.compress(format, webpQuality, stream)
      val output = Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)

      if (finalBitmap !== outBitmap) {
        finalBitmap.recycle()
      }
      outBitmap.recycle()
      resized.recycle()
      maskBitmap.recycle()
      scaledMask.recycle()
      return output
    } finally {
      inputTensor.close()
      result?.close()
    }
  }
}
