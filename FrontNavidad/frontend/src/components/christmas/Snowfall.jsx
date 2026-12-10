import { useTheme } from '../../context/ThemeContext'

export default function Snowfall() {
    const { snowEnabled } = useTheme()

    if (!snowEnabled) return null

    return <div className="retro-snow-layer" aria-hidden="true" />
}
