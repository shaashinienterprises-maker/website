import { motion } from "motion/react";

export function SchoolKidIllustration() {
  return (
    <motion.div
      aria-hidden="true"
      data-testid="school-kid-illustration"
      className="relative mx-auto w-full max-w-[340px] origin-bottom drop-shadow-[0_24px_25px_rgba(115,45,91,0.2)]"
      animate={{ y: [0, -9, 0], rotate: [-1, 1, -1] }}
      transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="absolute inset-[8%] rounded-full bg-white/35 blur-2xl" />
      <svg viewBox="0 0 320 360" fill="none" xmlns="http://www.w3.org/2000/svg" className="relative w-full overflow-visible">
        <motion.g
          animate={{ rotate: [0, -14, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
          style={{ transformOrigin: "224px 153px" }}
        >
          <path d="M206 174C224 162 231 141 236 118L242 96C244 86 256 84 260 93L260 100C267 92 278 97 275 106L272 117C279 111 289 118 284 127L279 139C284 136 291 141 286 150L272 172C262 188 244 197 224 197H207V174Z" fill="#F6B58B" stroke="#823B39" strokeWidth="5" strokeLinejoin="round" />
          <path d="M240 101L240 90M259 99L261 88M276 112L281 105M285 137L293 132" stroke="#823B39" strokeWidth="5" strokeLinecap="round" />
        </motion.g>
        <path d="M91 166C69 168 58 186 63 215L78 269L124 255L112 181C109 168 101 164 91 166Z" fill="#F2645A" stroke="#823B39" strokeWidth="6" strokeLinejoin="round" />
        <path d="M86 190L105 183M80 208L111 198M85 227L116 217" stroke="#FFD47C" strokeWidth="5" strokeLinecap="round" />
        <path d="M118 281L114 320L149 320L157 278M190 278L201 319L236 319L224 268" fill="#F6B58B" stroke="#823B39" strokeWidth="6" strokeLinejoin="round" />
        <path d="M108 316C109 305 116 300 125 304L145 313C151 316 154 324 151 331H108V316ZM197 315C202 304 210 302 219 308L237 319C243 323 243 330 239 335H204L197 315Z" fill="#FCFCF7" stroke="#823B39" strokeWidth="6" strokeLinejoin="round" />
        <path d="M112 243C115 223 129 211 153 211H188C210 211 222 228 222 250L225 286C207 298 132 299 111 285L112 243Z" fill="#FFFDF5" stroke="#823B39" strokeWidth="6" strokeLinejoin="round" />
        <path d="M151 213L164 229L177 212L191 218L174 240H153L137 218L151 213Z" fill="#7DC8FF" stroke="#823B39" strokeWidth="4" strokeLinejoin="round" />
        <path d="M157 239L165 233L174 239L169 265L165 277L160 265L157 239Z" fill="#F2645A" stroke="#823B39" strokeWidth="4" strokeLinejoin="round" />
        <path d="M111 278C136 292 201 293 224 277L228 298C200 312 133 312 108 297L111 278Z" fill="#4778DB" stroke="#823B39" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="185" cy="266" r="4" fill="#F7B955" />
        <path d="M100 178C87 164 79 150 82 128C84 105 102 87 126 86L171 91C190 94 204 110 203 134L199 164C196 189 179 207 153 211C129 214 110 201 100 178Z" fill="#FFC59C" stroke="#823B39" strokeWidth="6" strokeLinejoin="round" />
        <path d="M84 139C78 108 94 81 126 72C158 62 190 77 201 104C189 98 175 93 161 92C150 111 126 124 84 139Z" fill="#55352F" stroke="#823B39" strokeWidth="6" strokeLinejoin="round" />
        <path d="M100 145C105 139 113 138 119 143M160 142C166 136 175 137 180 143" stroke="#633C34" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="112" cy="154" rx="4" ry="6" fill="#27324A" />
        <ellipse cx="168" cy="153" rx="4" ry="6" fill="#27324A" />
        <path d="M134 156L128 172L137 174" stroke="#D9866D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M125 185C135 198 153 198 164 183" stroke="#A63F49" strokeWidth="5" strokeLinecap="round" />
        <path d="M94 111C103 78 132 70 153 74" stroke="#714337" strokeWidth="6" strokeLinecap="round" />
        <path d="M231 45L238 60L254 63L242 74L245 90L231 82L217 90L220 74L208 63L224 60L231 45Z" fill="#FFD449" />
        <path d="M56 89L61 99L72 101L64 109L66 120L56 114L46 120L48 109L40 101L51 99L56 89Z" fill="#62CFC3" />
        <circle cx="251" cy="222" r="7" fill="#F2645A" />
        <circle cx="73" cy="260" r="5" fill="#FFD449" />
      </svg>
    </motion.div>
  );
}
