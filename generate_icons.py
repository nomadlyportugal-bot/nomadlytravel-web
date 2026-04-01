import os
import subprocess

def generate_asset(source, target, width, height=None):
    """Génère un asset redimensionné via sips (macOS native) avec format PNG forcé."""
    if height is None:
        height = width
    print(f"Génération de {os.path.basename(target)} ({width}x{height})...")
    # -s format png force l'extension interne même si le suffixe est jpg/png
    # -z width height redimensionne
    subprocess.run(["sips", "-s", "format", "png", "-z", str(height), str(width), source, "--out", target], check=True)

def main():
    root = "/Users/fwancki/Documents/NomadlyAPP"
    source_icon = os.path.join(root, "resources/icon.png")
    source_splash = os.path.join(root, "resources/splash.png")
    
    # 1. Icons (iOS & Android)
    ios_icon_path = os.path.join(root, "ios/App/App/Assets.xcassets/AppIcon.appiconset")
    ios_icons = {
        "AppIcon-20x20@1x.png": 20, "AppIcon-20x20@2x.png": 40, "AppIcon-20x20@3x.png": 60,
        "AppIcon-29x29@1x.png": 29, "AppIcon-29x29@2x.png": 58, "AppIcon-29x29@3x.png": 87,
        "AppIcon-40x40@1x.png": 40, "AppIcon-40x40@2x.png": 80, "AppIcon-40x40@3x.png": 120,
        "AppIcon-60x60@2x.png": 120, "AppIcon-60x60@3x.png": 180,
        "AppIcon-76x76@1x.png": 76, "AppIcon-76x76@2x.png": 152,
        "AppIcon-83.5x83.5@2x.png": 167, "AppIcon-512@2x.png": 1024
    }

    for name, size in ios_icons.items():
        generate_asset(source_icon, os.path.join(ios_icon_path, name), size)

    android_res = os.path.join(root, "android/app/src/main/res")
    for folder, size in {"mipmap-mdpi": 48, "mipmap-hdpi": 72, "mipmap-xhdpi": 96, "mipmap-xxhdpi": 144, "mipmap-xxxhdpi": 192}.items():
        fpath = os.path.join(android_res, folder)
        os.makedirs(fpath, exist_ok=True)
        generate_asset(source_icon, os.path.join(fpath, "ic_launcher.png"), size)
        generate_asset(source_icon, os.path.join(fpath, "ic_launcher_round.png"), size)

    # 2. Splash Screens (iOS & Android)
    if os.path.exists(source_splash):
        ios_splash_path = os.path.join(root, "ios/App/App/Assets.xcassets/Splash.imageset")
        if os.path.exists(ios_splash_path):
            generate_asset(source_splash, os.path.join(ios_splash_path, "Default@1x~universal~anyany.png"), 2732, 2732)
            generate_asset(source_splash, os.path.join(ios_splash_path, "Default@1x~universal~anyany-dark.png"), 2732, 2732)
            generate_asset(source_splash, os.path.join(ios_splash_path, "Default@2x~universal~anyany.png"), 2732, 2732)
            generate_asset(source_splash, os.path.join(ios_splash_path, "Default@2x~universal~anyany-dark.png"), 2732, 2732)
            generate_asset(source_splash, os.path.join(ios_splash_path, "Default@3x~universal~anyany.png"), 2732, 2732)
            generate_asset(source_splash, os.path.join(ios_splash_path, "Default@3x~universal~anyany-dark.png"), 2732, 2732)

        # Android Splash
        for splash_folder in ["drawable", "drawable-land-mdpi", "drawable-land-hdpi", "drawable-land-xhdpi", "drawable-land-xxhdpi", "drawable-land-xxxhdpi", 
                              "drawable-port-mdpi", "drawable-port-hdpi", "drawable-port-xhdpi", "drawable-port-xxhdpi", "drawable-port-xxxhdpi"]:
            spath = os.path.join(android_res, splash_folder)
            os.makedirs(spath, exist_ok=True)
            generate_asset(source_splash, os.path.join(spath, "splash.png"), 2732, 2732)

    print("\n✅ Toutes les ressources (Icônes & Splash) ont été forgées avec succès.")

if __name__ == "__main__":
    main()
