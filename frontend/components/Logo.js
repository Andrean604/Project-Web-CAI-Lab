// Logo Beemind Lab: sel sarang lebah (heksagon) dengan tiga garis lebah.
// Taruh di: components/Logo.js. Untuk menukar dengan logo sendiri, ubah isi file ini.
export default function Logo({ className = "w-9 h-9" }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 40 40" className={className} fill="none">
            <defs>
                <linearGradient
                    id="beemind-logo-gradient"
                    x1="4"
                    y1="2"
                    x2="36"
                    y2="38"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stopColor="#4F46E5" />
                    <stop offset="1" stopColor="#06B6D4" />
                </linearGradient>
            </defs>
            <path d="M20 2l15.6 9v18L20 38 4.4 29V11L20 2z" fill="url(#beemind-logo-gradient)" />
            <rect x="11" y="13.5" width="18" height="3.2" rx="1.6" fill="#fff" />
            <rect x="11" y="18.4" width="18" height="3.2" rx="1.6" fill="#fff" opacity="0.85" />
            <rect x="11" y="23.3" width="18" height="3.2" rx="1.6" fill="#fff" opacity="0.7" />
        </svg>
    );
}
