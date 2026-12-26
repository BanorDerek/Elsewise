#import <React/RCTBridgeModule.h>

// Makes the Swift GameCenterModule available to JavaScript as
// NativeModules.GameCenterModule.
@interface RCT_EXTERN_MODULE(GameCenterModule, NSObject)
RCT_EXTERN_METHOD(isAvailable:(RCTPromiseResolveBlock)resolve rejecter:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(signIn:(RCTPromiseResolveBlock)resolve rejecter:(RCTPromiseRejectBlock)reject)
@end
