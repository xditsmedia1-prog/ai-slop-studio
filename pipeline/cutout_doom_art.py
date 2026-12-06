"""Extract halo-free transparent cutouts from raw white-background Doom v2 character art.

Copies `bg_bunker.png` and converts `char_hulk.png` + `char_doom.png` into trimmed,
16px-padded RGBA PNG cutouts (`char_hulk_cutout.png`, `char_doom_cutout.png`) under
`remotion-engine/public/projects/doom_collector_v2/art/`.
"""

from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter, label


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_RAW_DIR = REPO_ROOT / "assets" / "doom_v2_art_raw"
DEFAULT_OUT_DIR = (
    REPO_ROOT / "remotion-engine" / "public" / "projects" / "doom_collector_v2" / "art"
)


def _flood_white_background(
    rgb: np.ndarray,
    white_thresh: int = 232,
    chroma_max: int = 26,
) -> np.ndarray:
    """Return boolean mask of pure/near-white background pixels connected to image borders."""
    min_c = rgb.min(axis=2)
    max_c = rgb.max(axis=2)
    chroma = max_c.astype(np.int16) - min_c.astype(np.int16)
    candidates = (min_c >= white_thresh) & (chroma <= chroma_max)

    # 4-connected labeling keeps flood-fill from leaking through thin diagonal ink lines
    struct4 = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], dtype=np.int32)
    comp, _ = label(candidates, structure=struct4)

    border_labels = np.unique(
        np.concatenate([comp[0, :], comp[-1, :], comp[:, 0], comp[:, -1]])
    )
    border_labels = border_labels[border_labels > 0]
    return np.isin(comp, border_labels)


def _defringe_and_feather(rgb: np.ndarray, bg_mask: np.ndarray) -> np.ndarray:
    """Build smooth anti-aliased alpha matte and defringe edge RGB against dark ink."""
    h, w, _ = rgb.shape
    fg_alpha = np.where(bg_mask, 0.0, 1.0).astype(np.float32)

    # Measure distance into foreground from transparent background
    dist_fg = distance_transform_edt(~bg_mask)
    edge_band = (~bg_mask) & (dist_fg <= 1.8)

    lum = rgb.mean(axis=2)
    chroma = rgb.max(axis=2).astype(np.float32) - rgb.min(axis=2).astype(np.float32)
    light_edge = edge_band & (lum >= 182.0) & (chroma <= 34.0)

    # Ramp alpha smoothly on bright neutral boundary pixels
    ramp = np.clip((248.0 - lum) / 66.0, 0.0, 1.0)
    fg_alpha[light_edge] = ramp[light_edge]

    # Subtle localized alpha feather only right along silhouette perimeter
    perimeter = binary_dilation(bg_mask, iterations=1) ^ bg_mask
    blurred_alpha = gaussian_filter(fg_alpha, sigma=0.55)
    fg_alpha[perimeter] = np.minimum(fg_alpha[perimeter], blurred_alpha[perimeter])
    fg_alpha[bg_mask] = 0.0

    # Color defringing: replace washed-out boundary RGB with nearest opaque interior ink/color
    solid_interior = (~bg_mask) & (dist_fg > 1.8) & (lum < 236.0)
    need_defringe = bg_mask | ((dist_fg <= 1.8) & (fg_alpha < 0.96))
    out_rgb = rgb.copy()
    if np.any(solid_interior) and np.any(need_defringe):
        _, indices = distance_transform_edt(~solid_interior, return_indices=True)
        nearest_rgb = rgb[indices[0], indices[1]]
        blend_w = np.clip((1.0 - fg_alpha) * 1.15, 0.0, 1.0)[..., None]
        blended = (
            out_rgb.astype(np.float32) * (1.0 - blend_w)
            + nearest_rgb.astype(np.float32) * blend_w
        )
        out_rgb[need_defringe] = np.clip(blended[need_defringe], 0, 255).astype(np.uint8)

    alpha_u8 = np.clip(np.round(fg_alpha * 255.0), 0, 255).astype(np.uint8)
    return np.dstack([out_rgb, alpha_u8])


def _trim_and_pad(rgba: np.ndarray, pad: int = 16) -> Image.Image:
    """Crop tight to opaque content (alpha > 8) and add uniform transparent padding."""
    alpha = rgba[:, :, 3]
    ys, xs = np.where(alpha > 8)
    if len(ys) == 0 or len(xs) == 0:
        return Image.fromarray(rgba, mode="RGBA")
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    cropped = Image.fromarray(rgba[y0:y1, x0:x1], mode="RGBA")
    padded = Image.new("RGBA", (cropped.width + pad * 2, cropped.height + pad * 2), (0, 0, 0, 0))
    padded.paste(cropped, (pad, pad))
    return padded


def cutout_character(
    src_path: Path,
    dst_path: Path,
    white_thresh: int = 232,
    pad: int = 16,
) -> tuple[int, int]:
    """Remove white background cleanly (via rembg if installed, else flood-fill + defringe)."""
    with Image.open(src_path) as im:
        src_rgba = im.convert("RGBA")

    # Optional rembg path when available
    try:
        from rembg import remove  # type: ignore

        removed = remove(src_rgba)
        arr = np.array(removed.convert("RGBA"), dtype=np.uint8)
        result = _trim_and_pad(arr, pad=pad)
    except ImportError:
        rgb = np.array(src_rgba.convert("RGB"), dtype=np.uint8)
        bg_mask = _flood_white_background(rgb, white_thresh=white_thresh)
        arr = _defringe_and_feather(rgb, bg_mask)
        result = _trim_and_pad(arr, pad=pad)

    dst_path.parent.mkdir(parents=True, exist_ok=True)
    result.save(dst_path, format="PNG")
    return result.size


def process_raw_art(raw_dir: Path, out_dir: Path, white_thresh: int = 232, pad: int = 16) -> int:
    """Process bg_bunker.png, char_hulk.png, and char_doom.png if present."""
    required = ["bg_bunker.png", "char_hulk.png", "char_doom.png"]
    missing = [name for name in required if not (raw_dir / name).is_file()]
    if missing:
        print(f"Missing raw art in {raw_dir}: {', '.join(missing)}")
        return 1

    out_dir.mkdir(parents=True, exist_ok=True)
    bg_dst = out_dir / "bg_bunker.png"
    shutil.copy2(raw_dir / "bg_bunker.png", bg_dst)
    print(f"Copied background: {bg_dst}")

    for src_name, dst_name in [
        ("char_hulk.png", "char_hulk_cutout.png"),
        ("char_doom.png", "char_doom_cutout.png"),
    ]:
        w, h = cutout_character(
            raw_dir / src_name,
            out_dir / dst_name,
            white_thresh=white_thresh,
            pad=pad,
        )
        print(f"Saved cutout: {out_dir / dst_name} ({w}x{h})")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Cut out white-background Doom v2 character art.")
    parser.add_argument("--raw-dir", type=Path, default=DEFAULT_RAW_DIR)
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--white-thresh", type=int, default=232)
    parser.add_argument("--pad", type=int, default=16)
    args = parser.parse_args()
    return process_raw_art(args.raw_dir, args.out_dir, white_thresh=args.white_thresh, pad=args.pad)


if __name__ == "__main__":
    sys.exit(main())
