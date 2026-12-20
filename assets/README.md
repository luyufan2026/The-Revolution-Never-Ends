# Visual asset provenance

All photographic assets are **reference crops extracted from screenshots supplied by the user on 2026-11-17**. They are not original full-resolution photographs, and no photographer, source institution, or original license was supplied. **Underlying copyright and public exhibition/publication permissions are unverified.** These references are included for the classroom prototype; clear the underlying rights or replace them with documented licensed/public-domain originals before public exhibition. No public-domain or Creative Commons status is claimed.

The photographs are visual reconstructions for the fictional state of Janiculum. They are not evidence of consequences caused by the game's fictional policies. Text, laws, documents, and signatures are rendered by the application, not copied from historical documents. Existing screenshot headings, captions, counters, and share controls have been excluded from the crops. Visible political flags and real-government names were avoided when selecting reference areas.

| Asset | User screenshot | Selected reference |
| --- | --- | --- |
| `images/janus-cover.webp` | 23.36.42 | Left Janus sculpture photograph; monochrome 4:5 crop |
| `images/underground-1970.webp` | 23.36.57 | Left underground printing-room photograph |
| `images/archive-2020.webp` | 23.37.10 | Right archive desk photograph |
| `images/paper-texture.webp` | 23.37.24 | Blank paper interior, without text |
| `images/revolution-square.webp` | 23.37.36 | Center crowd photograph, excluding text and flags |
| `images/printing-press.webp` | 23.37.49 | Printing machinery photograph |
| `images/censored-press.webp` | 23.39.05 | Right newspaper-printing photograph; identifiable newspaper mastheads excluded |
| `images/industrial-workers.webp` | 23.39.14 | Left factory-workers photograph |
| `images/public-services.webp` | 23.39.23 | Lower-right residential buildings; social controls excluded |
| `images/market-district.webp` | 23.39.23 | Left supermarket interior |
| `images/industrial-warehouse.webp` | 23.39.23 | Upper-right container-port photograph |
| `images/constitutional-chamber.webp` | 23.39.35 | Left parliamentary chamber photograph |
| `images/surveillance-city.webp` | 23.39.49 | Left concrete wall and camera photograph |
| `images/founding-document.webp` | 23.37.24 | Blank portrait-format paper crop; no historical wording |
| `images/constitution-paper.webp` | 23.37.24 | Different blank portrait-format paper crop |
| `images/archive-collage.webp` | 23.40.35 | Left archive-desk photograph; the montage containing identifiable historical stamps and persons was not used |
| `images/monument-2070.webp` | 23.40.49 | Left monument photograph, treated as a fictional future memorial |
| `icons/janus-emblem.svg` | Original code-native vector | Original geometric mirrored double-profile drawing produced for this project with Codex; no stock icon or traced historical national emblem |

The same blank paper source is intentionally used for the founding declaration and constitution so that every word and signature remains editable HTML. The `archive-collage` filename follows the requested manifest; its present image is the safe archive-desk reference, not a fabricated claim to an original composite.

`js/assets.js` is the single frontend path manifest. Paths remain relative for GitHub Pages repository hosting. `extract_reference_assets.py` records the reproducible normalized crops and WebP conversion; rerun it with a directory containing the original screenshot files if those files are available. The full source screenshots are not duplicated in this project.

No AI-generated raster replacement images were used. Extraction used Python/Pillow for crop, grayscale conversion, and WebP encoding. No synthesized photographic detail, fabricated image credits, or implied license was added.
