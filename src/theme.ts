// A theme is a list of eight colours. The rest of the site reads only these.

export type Theme = {
	id: string
	name: string
	/** Dark ink on a light ground. */
	light?: boolean
	colors: {
		bg: string
		panel: string
		border: string
		comment: string
		textSecondary: string
		text: string
		textPrimary: string
		accent: string
	}
}

export const themes: Theme[] = [
	{
		id: "nightkeeper",
		name: "Night Keeper",
		colors: {
			bg: "#16150f",
			panel: "#26241c",
			border: "#3c382b",
			comment: "#988b72",
			textSecondary: "#bcaf96",
			text: "#dcd2bc",
			textPrimary: "#f7f0e1",
			accent: "#e0b04a",
		},
	},
	{
		id: "daylight",
		name: "Daylight Survey",
		light: true,
		colors: {
			bg: "#f5f1e8",
			panel: "#ebe4d5",
			border: "#d8cdb8",
			comment: "#655c45",
			textSecondary: "#5b5342",
			text: "#3d372a",
			textPrimary: "#241f14",
			accent: "#a0362a",
		},
	},
	{
		id: "moss",
		name: "Moss Terrarium",
		colors: {
			bg: "#151d17",
			panel: "#1e2a20",
			border: "#31432f",
			comment: "#879a7f",
			textSecondary: "#a0b495",
			text: "#c2d3b5",
			textPrimary: "#e4efd9",
			accent: "#8fc35e",
		},
	},
	{
		id: "mono-light",
		name: "Monochrome Light",
		light: true,
		colors: {
			bg: "#ffffff",
			panel: "#f5f5f5",
			border: "#e0e0e0",
			comment: "#696969",
			textSecondary: "#595959",
			text: "#424242",
			textPrimary: "#212121",
			accent: "#525252",
		},
	},
	{
		id: "mono-dark",
		name: "Monochrome Dark",
		colors: {
			bg: "#0a0a0a",
			panel: "#1a1a1a",
			border: "#2a2a2a",
			comment: "#8f8f8f",
			textSecondary: "#a3a3a3",
			text: "#b8b8b8",
			textPrimary: "#e8e8e8",
			accent: "#a0a0a0",
		},
	},
]

const THEME_STORAGE_KEY = "smiduweorc-theme"
const THEME_COLORS_STORAGE_KEY = "smiduweorc-theme-colors"

export function getStoredTheme(): string {
	if (typeof window === "undefined") return themes[0].id
	try {
		return localStorage.getItem(THEME_STORAGE_KEY) || themes[0].id
	} catch {
		return themes[0].id
	}
}

export function setStoredTheme(themeId: string): void {
	if (typeof window === "undefined") return
	try {
		localStorage.setItem(THEME_STORAGE_KEY, themeId)
	} catch {
		// storage unavailable; the choice still holds for this session
	}
}

export function applyTheme(theme: Theme): void {
	if (typeof document === "undefined") return

	const root = document.documentElement
	root.toggleAttribute("data-light", theme.light === true)
	root.style.setProperty("--color-theme-bg", theme.colors.bg)
	root.style.setProperty("--color-theme-panel", theme.colors.panel)
	root.style.setProperty("--color-theme-border", theme.colors.border)
	root.style.setProperty("--color-theme-comment", theme.colors.comment)
	root.style.setProperty("--color-theme-text-secondary", theme.colors.textSecondary)
	root.style.setProperty("--color-theme-text", theme.colors.text)
	root.style.setProperty("--color-theme-text-primary", theme.colors.textPrimary)
	root.style.setProperty("--color-theme-accent", theme.colors.accent)

	// Read by the inline script in index.html, so the palette applies before first paint.
	try {
		localStorage.setItem(THEME_COLORS_STORAGE_KEY, JSON.stringify(theme.colors))
	} catch {
		// storage unavailable; the theme still applies for this session
	}

	document
		.querySelector("meta[name=\"theme-color\"]")
		?.setAttribute("content", theme.colors.bg)
}

export function initializeTheme(): Theme {
	const storedThemeId = getStoredTheme()
	const theme = themes.find(t => t.id === storedThemeId) || themes[0]
	applyTheme(theme)
	return theme
}
