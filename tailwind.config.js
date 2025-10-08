module.exports = {
  content: ["./pages/*.{html,js}", "./index.html", "./js/*.js"],
  theme: {
    extend: {
      colors: {
        // Primary Colors
        primary: "#1A1A1A", // gray-900 - Disciplined strength, foundational authority
        secondary: "#F8F9FA", // gray-50 - Clean canvas, respectful space
        accent: "#DC2626", // red-600 - Focused action, achievement moments
        
        // Background Colors
        background: "#FFFFFF", // white - Pure clarity, uncompromising standards
        surface: "#F1F5F9", // slate-100 - Subtle depth, gentle separation
        
        // Text Colors
        "text-primary": "#111827", // gray-900 - Clear communication, confident voice
        "text-secondary": "#6B7280", // gray-500 - Supporting information, respectful hierarchy
        
        // Status Colors
        success: "#059669", // emerald-600 - Progress confirmation, belt advancement
        warning: "#D97706", // amber-600 - Gentle urgency, class capacity alerts
        error: "#DC2626", // red-600 - Helpful correction, form guidance
        
        // Additional Grays for Flexibility
        "gray-50": "#F8F9FA",
        "gray-100": "#F1F5F9",
        "gray-200": "#E5E7EB",
        "gray-500": "#6B7280",
        "gray-900": "#111827",
        
        // Red Variations
        "red-600": "#DC2626",
        "red-700": "#B91C1C",
        
        // Emerald Variations
        "emerald-600": "#059669",
        
        // Amber Variations
        "amber-600": "#D97706",
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
      boxShadow: {
        'discipline': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'authority': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
      transitionDuration: {
        '300': '300ms',
        '400': '400ms',
      },
      transitionTimingFunction: {
        'discipline': 'ease-in-out',
      },
      animation: {
        'reveal': 'reveal 400ms ease-in-out forwards',
        'fade-in': 'fadeIn 300ms ease-in-out',
      },
      keyframes: {
        reveal: {
          '0%': { opacity: '0', transform: 'translateY(2rem)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderWidth: {
        '3': '3px',
      },
    },
  },
  plugins: [],
}