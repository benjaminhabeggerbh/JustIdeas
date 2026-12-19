plugins {
    id("com.android.application")
}

android {
    namespace = "ch.justideas.bubbles"
    compileSdk = 35

    defaultConfig {
        applicationId = "ch.justideas.bubbles"
        minSdk = 26
        targetSdk = 35
        versionCode = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
        versionName = "1.0." + (System.getenv("GITHUB_RUN_NUMBER") ?: "0")
    }

    // A fixed key (committed on purpose) so each new APK installs as an update over the last one.
    signingConfigs {
        getByName("debug") {
            storeFile = file("idea-bubbles.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    // Keeps the Kotlin standard library parts the AndroidX libraries pull in on one version (no duplicate classes).
    implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.9.24"))
    implementation("androidx.activity:activity:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}

// The app shows the same page as the web version: copy ../public and the seed ideas.json into the APK's assets.
abstract class CopyWebAssets : DefaultTask() {
    @get:InputDirectory abstract val publicDir: DirectoryProperty
    @get:InputFile abstract val seedFile: RegularFileProperty
    @get:OutputDirectory abstract val outputDir: DirectoryProperty

    @TaskAction
    fun copy() {
        val out = outputDir.get().asFile
        out.deleteRecursively()
        out.mkdirs()
        publicDir.get().asFile.copyRecursively(out, overwrite = true)
        seedFile.get().asFile.copyTo(File(out, "ideas.json"), overwrite = true)
    }
}

val copyWebAssets = tasks.register<CopyWebAssets>("copyWebAssets") {
    publicDir.set(rootProject.layout.projectDirectory.dir("../public"))
    seedFile.set(rootProject.layout.projectDirectory.file("../ideas.json"))
}

androidComponents {
    onVariants { variant ->
        variant.sources.assets?.addGeneratedSourceDirectory(copyWebAssets, CopyWebAssets::outputDir)
    }
}
