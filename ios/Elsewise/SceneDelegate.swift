import UIKit
import React
import React_RCTAppDelegate

// iOS 27 requires the scene-based life cycle: an app built with the iOS 27 SDK
// that still creates its window in the AppDelegate is killed at launch
// (__UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption).
//
// The AppDelegate still owns React Native. This class only creates the window
// for the scene iOS gives us and starts React Native in it, exactly as the
// AppDelegate used to.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard
      let windowScene = scene as? UIWindowScene,
      let appDelegate = UIApplication.shared.delegate as? AppDelegate,
      let factory = appDelegate.reactNativeFactory
    else { return }

    let window = UIWindow(windowScene: windowScene)
    self.window = window
    appDelegate.window = window
    factory.startReactNative(
      withModuleName: "Elsewise",
      in: window,
      launchOptions: nil
    )
  }
}
