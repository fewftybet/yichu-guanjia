# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# ---- ClosetArchive release keeps ----
# Application code (MainApplication / MainActivity / BuildConfig).
-keep class com.myclosetx.** { *; }

# React Native core, Hermes and JNI entry points.
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
    @com.facebook.react.bridge.ReactProp <methods>;
}

# Native modules bridged from JS (many ship no consumer ProGuard rules).
-keep class com.dieam.reactnativepushnotification.** { *; }
-keep class com.imagepicker.** { *; }
-keep class com.ammarahmed.scopedstorage.** { *; }
-keep class com.ReactNativeBlobUtil.** { *; }
-keep class com.imagepalette.** { *; }
-keep class com.reactnativeimageresizer.** { *; }
-keep class com.oblador.vectoricons.** { *; }
-keep class org.devio.rn.splashscreen.** { *; }
-keep class com.th3rdwave.safeareacontext.** { *; }
-keep class com.swmansion.** { *; }

# Keep annotations / generics metadata used by reflection.
-keepattributes *Annotation*, Signature, InnerClasses, EnclosingMethod

# ONNX Runtime (JNI + reflection based Java API) used by background removal.
-keep class ai.onnxruntime.** { *; }
-dontwarn ai.onnxruntime.**
