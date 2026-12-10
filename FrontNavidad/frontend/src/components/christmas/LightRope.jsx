const BULB_COUNT = 32

export default function LightRope() {
    return (
        <div className="lightrope-wrap" aria-hidden="true">
            <ul className="lightrope">
                {Array.from({ length: BULB_COUNT }).map((_, index) => (
                    <li key={index} />
                ))}
            </ul>
        </div>
    )
}
