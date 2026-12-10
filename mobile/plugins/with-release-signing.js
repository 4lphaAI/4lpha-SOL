// Release signing for the dApp Store APK. The keystore and its passwords live outside the
// repository, in a properties file the developer creates (default
// ~/.4lpha-android/signing.properties, or the path in ALPHA4_SIGNING_PROPERTIES):
//   storeFile=C:/Users/<you>/.4lpha-android/alpha4-release.jks
//   storePassword=...
//   keyAlias=alpha4
//   keyPassword=...
// Gradle reads it at build time; nothing about it is written into the project. Without the file,
// release builds fall back to the debug key (fine on a test phone, rejected by the dApp Store), so
// check a store build with `apksigner verify --print-certs` before uploading.
const { withAppBuildGradle } = require('expo/config-plugins')

const MARK = '// alpha4 release signing'

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents
    if (src.includes(MARK)) return cfg
    const load = [
      MARK,
      "def alpha4SigningFile = file(System.getenv('ALPHA4_SIGNING_PROPERTIES') ?: (System.getProperty('user.home') + '/.4lpha-android/signing.properties'))",
      'def alpha4Signing = new Properties()',
      'if (alpha4SigningFile.exists()) { alpha4SigningFile.withInputStream { alpha4Signing.load(it) } }',
      '',
    ].join('\n')
    const release = [
      "            keyPassword 'android'",
      '        }',
      '        if (alpha4SigningFile.exists()) {',
      '            release {',
      "                storeFile file(alpha4Signing['storeFile'])",
      "                storePassword alpha4Signing['storePassword']",
      "                keyAlias alpha4Signing['keyAlias']",
      "                keyPassword alpha4Signing['keyPassword']",
      '            }',
      '        }',
    ].join('\n')
    const steps = [
      [/\nandroid \{/, `\n${load}android {`],
      [/            keyPassword 'android'\n        \}/, release],
      [
        /(\/\/ see https:\/\/reactnative\.dev\/docs\/signed-apk-android\.\n\s*)signingConfig signingConfigs\.debug/,
        '$1signingConfig alpha4SigningFile.exists() ? signingConfigs.release : signingConfigs.debug',
      ],
    ]
    for (const [re, to] of steps) {
      if (!re.test(src)) throw new Error('with-release-signing: anchor not found in app/build.gradle: ' + re)
      src = src.replace(re, to)
    }
    cfg.modResults.contents = src
    return cfg
  })
}
