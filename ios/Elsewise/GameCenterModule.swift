import Foundation
import GameKit
import UIKit
import React

// Signs the player in to Game Center and returns Apple's signed proof of who
// they are. The server checks that proof against Apple's certificate before
// linking Game Center to the player's account (see backend identity.ts).
@objc(GameCenterModule)
class GameCenterModule: NSObject {
  @objc static func requiresMainQueueSetup() -> Bool { true }

  @objc func isAvailable(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    resolve(true)
  }

  @objc func signIn(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    DispatchQueue.main.async {
      let player = GKLocalPlayer.local
      if player.isAuthenticated {
        self.proof(for: player, resolve, reject)
        return
      }
      var answered = false
      player.authenticateHandler = { viewController, error in
        if let viewController = viewController {
          // Game Center wants to show its own sign-in screen.
          GameCenterModule.topViewController()?.present(viewController, animated: true)
          return
        }
        if answered { return }
        answered = true
        if player.isAuthenticated {
          self.proof(for: player, resolve, reject)
        } else if let error = error {
          reject("gamecenter_failed", error.localizedDescription, error)
        } else {
          reject("gamecenter_cancelled", "Game Center sign-in was cancelled", nil)
        }
      }
    }
  }

  private func proof(
    for player: GKLocalPlayer,
    _ resolve: @escaping RCTPromiseResolveBlock,
    _ reject: @escaping RCTPromiseRejectBlock
  ) {
    player.fetchItems(forIdentityVerificationSignature: { publicKeyURL, signature, salt, timestamp, error in
      if let error = error {
        reject("gamecenter_failed", error.localizedDescription, error)
        return
      }
      guard let publicKeyURL = publicKeyURL, let signature = signature, let salt = salt else {
        reject("gamecenter_failed", "Game Center did not return a signature", nil)
        return
      }
      resolve([
        "publicKeyUrl": publicKeyURL.absoluteString,
        "signature": signature.base64EncodedString(),
        "salt": salt.base64EncodedString(),
        "timestamp": String(timestamp),
        "teamPlayerId": player.teamPlayerID,
        "bundleId": Bundle.main.bundleIdentifier ?? "",
        "displayName": player.displayName,
      ])
    })
  }

  private static func topViewController() -> UIViewController? {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let windows = scenes.flatMap { $0.windows }
    var top = (windows.first { $0.isKeyWindow } ?? windows.first)?.rootViewController
    while let presented = top?.presentedViewController { top = presented }
    return top
  }
}
