/* What the tiger "says" when the visitor rests on an orbit dot: tiny
   kaomoji / symbol reactions, one mood per destination. Text glyphs only:
   no emoji-presentation characters (they ignore the colour). Keyed by the
   orbit item id (data/orbit.ts). */
export const REACTIONS: Record<string, string[]> = {
  // happy — the party
  'the-party': ['(˶ᵔ ᵕ ᵔ˶)', '⸜(｡˃ ᵕ ˂ )⸝♡', '٩(ˊᗜˋ*)و', '₊˚⊹♡', '✧˖°', '♪♫', '\\(^o^)/', 'ʚ♡ɞ'],
  // slacky, goofing off — sketches
  sketches: ['( ˘ ³˘)', '¯\\_(ツ)_/¯', '(￣ー￣)ゞ', 'zzZ', '( ´ ▽ ` )~', '(¬‿¬)', '~ ~', 'ᗢ ₊˚'],
  // puzzled — about
  about: ['(・・?)', '( ˙▿˙ )?', '(⊙_⊙)？', '??', '¿?', 'ʚ?ɞ', '(・_・ヾ', '?!'],
  // calling / connecting — contact
  contact: ['☏', '((( ☏ )))', '(っ˘ω˘)っ ☏', '･･･', '⟨⟨ ⟩⟩', '⇄', '⊠', '‹𝟹'],
  // smart, focused — work
  work: ['(•̀ᴗ•́)و', '(⌐■_■)', '✎ ✓', '∴', '⌘', 'ᕦ(ò_óˇ)ᕤ', '→ ✧', '∑'],
  // nerdy — cv
  cv: ['(⌐□_□)', '</>', '{ ; }', 'π ∫ ∑', '(-_-)ゞ', '[✓] [✓]', '( •_•)>⌐■-■', '§ 1.2'],
};

export const DEFAULT_REACTION = ['✧', '!', '?'];

/* contact page links, keyed by their label (data/nav.ts SOCIAL) */
export const CONTACT_REACTIONS: Record<string, string[]> = {
  email: ['⊠', '(っ˘ω˘)っ ⊠', '⊠ ₊˚', '(˶ᵔ ᵕ ᵔ˶)', '⟡ sent?', '‹𝟹'],
  instagram: ['[◉¯]', '✧˖°', 'ᗢ₊˚✧', '( ˶ˆᗜˆ˵ )', '♡'],
  github: ['</>', '{ ; }', '(⌐■_■)', 'git push ✓', 'ᕦ(ò_óˇ)ᕤ', '∑'],
  linkedin: ['(•̀ᴗ•́)و', '(￣^￣)ゞ', '✓ connect', '⇄', '((( ☏ )))', '✧'],
};
