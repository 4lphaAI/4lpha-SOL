// Windows builds fail when an object file path passes 260 characters
// (react-native-gesture-handler's codegen sources nest very deep). Asking CMake
// for shorter object paths makes it hash long ones, which keeps every path
// under the limit without changing system settings (250 leaves room for the
// release build's longer RelWithDebInfo folder). The value must exceed the
// length of the deepest object directory (about 150 characters here) or CMake
// gives up on shortening.
const { withAppBuildGradle } = require('expo/config-plugins')

const ARG = '-DCMAKE_OBJECT_PATH_MAX=250'

module.exports = function withShortCmakeObjectPaths(config) {
  return withAppBuildGradle(config, (cfg) => {
    const src = cfg.modResults.contents
    if (!src.includes(ARG)) {
      cfg.modResults.contents = src.replace(
        /defaultConfig \{/,
        `defaultConfig {\n        externalNativeBuild {\n            cmake {\n                arguments "${ARG}"\n            }\n        }`,
      )
    }
    return cfg
  })
}
