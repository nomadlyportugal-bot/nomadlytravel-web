@import Capacitor;

CAP_PLUGIN(NomadlyScannerPlugin, "NomadlyScanner",
           CAP_PLUGIN_METHOD(startScan, CAPPluginReturnPromise);
           CAP_PLUGIN_METHOD(stopScan, CAPPluginReturnPromise);)
