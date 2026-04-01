
import { registerPlugin } from '@capacitor/core';

export interface NomadlyScannerPlugin {
    startScan(options: { mode: 'lidar' | 'panorama360'; tourName?: string; agentName?: string }): Promise<void>;
    stopScan(): Promise<void>;
    addListener(eventName: 'scanComplete', listenerFunc: (data: { url: string; metadataUrl?: string }) => void): Promise<import('@capacitor/core').PluginListenerHandle>;
}

const NomadlyScanner = registerPlugin<NomadlyScannerPlugin>('NomadlyScanner');

export default NomadlyScanner;
