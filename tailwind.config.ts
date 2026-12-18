
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./src/App.tsx",
		"./src/AppRoutes.tsx",
		"./src/components/AccesVoyageurs.tsx",
		"./src/components/BetaForm.tsx",
		"./src/components/Brand.tsx",
		"./src/components/BudgetPostes.tsx",
		"./src/components/FutureFeatures.tsx",
		"./src/components/Layout.tsx",
		"./src/components/MissionNoma.tsx",
		"./src/components/PartageVoyage.tsx",
		"./src/components/Quiz.tsx",
		"./src/components/SceneEnfant3D.tsx",
		"./src/components/V2Lot.tsx",
		"./src/components/VoyageReel.tsx",
		"./src/components/ui/accordion.tsx",
		"./src/components/ui/button.tsx",
		"./src/components/ui/input.tsx",
		"./src/lib/auth.tsx",
		"./src/main.tsx",
		"./src/pages/Account.tsx",
		"./src/pages/EspaceEnfant.tsx",
		"./src/pages/Home.tsx",
		"./src/pages/Pages.tsx",
		"./index.html",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
					dark: '#0f3d2c',
					light: '#dce8dd',
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))',
					dark: '#a84a2e',
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				cta: {
					DEFAULT: 'hsl(var(--cta))',
					foreground: 'hsl(var(--cta-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				// Nouvelle palette Nomadly
				nomadly: {
					primary: '#174f3a',          // Vert Nomadly principal
					'primary-dark': '#0f3d2c',   // Vert foncé pour hover
					'primary-light': '#dce8dd',  // Vert très clair pour fonds
					secondary: '#a84a2e',        // Terracotta conforme texte et boutons
					'secondary-dark': '#8a3a1f', // Terracotta profond pour hover
					'text': '#14231d',           // Gris texte principal
					'text-light': '#666666',     // Texte secondaire 
					'background': '#FFFFFF',     // Fond blanc
					'gray': '#F5F5F5',           // Gris clair
					'gray-medium': '#E6E6E6',    // Gris moyen
				}
			},
			fontFamily: {
				sans: ['"Open Sans"', 'system-ui', 'sans-serif'],
				heading: ['"Nunito"', 'Georgia', 'serif'],
				nunito: ['"Nunito"', 'sans-serif'],
				opensans: ['"Open Sans"', 'sans-serif'],
				// Gardons les autres polices pour la compatibilité
				serif: ['Playfair Display', 'Georgia', 'serif'],
				playfair: ['Playfair Display', 'Georgia', 'serif'],
				inter: ['Inter', 'sans-serif'],
				montserrat: ['Montserrat', 'sans-serif'],
				roboto: ['Roboto', 'sans-serif'],
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'fade-in': {
					'0%': {
						opacity: '0',
						transform: 'translateY(10px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)'
					}
				},
				'scale-in': {
					'0%': {
						opacity: '0',
						transform: 'scale(0.95)'
					},
					'100%': {
						opacity: '1',
						transform: 'scale(1)'
					}
				},
				'slide-up': {
					'0%': {
						opacity: '0',
						transform: 'translateY(20px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)'
					}
				},
				'pulse-gentle': {
					'0%, 100%': {
						opacity: '1'
					},
					'50%': {
						opacity: '0.8'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.8s ease-out forwards',
				'scale-in': 'scale-in 0.4s ease-out forwards',
				'slide-up': 'slide-up 0.5s ease-out forwards',
				'pulse-gentle': 'pulse-gentle 2s infinite',
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
