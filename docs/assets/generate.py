#!/usr/bin/env python3
"""Regenerate the README's original SVGs. Python 3.10+, standard library only."""

from html import escape
from pathlib import Path
import math

OUT = Path(__file__).resolve().parent
THEMES = {
    "dark": dict(bg="#121310", panel="#1d2018", fg="#f3f2e9", muted="#b6bbae", line="#454c3b", accent="#d2fc62", soft="#29351b", blue="#a7c8ee"),
    "light": dict(bg="#f3f2e9", panel="#ffffff", fg="#1c2316", muted="#535e48", line="#b9c3ac", accent="#3e5d14", soft="#e1edcb", blue="#285b8c"),
}


class Canvas:
    def __init__(self, theme, height, title, description):
        self.c = THEMES[theme]
        self.height = height
        self.marker = 'arrow-' + theme + '-' + ''.join(ch for ch in title.lower() if ch.isascii() and ch.isalnum())[:32]
        self.parts = [
            '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="%s" viewBox="0 0 1200 %s" role="img" aria-labelledby="title desc">' % (height, height),
            f'<title id="title">{escape(title)}</title><desc id="desc">{escape(description)}</desc>',
            '<defs>' + ''.join(f'<marker id="{self.marker + suffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 1 1 L 8 5 L 1 9" fill="none" stroke="{self.c[color]}" stroke-width="1.5"/></marker>' for suffix, color in [('', 'accent'), ('-blue', 'blue')]) + '</defs>',
            '<style>text{font-family:Arial,Helvetica,sans-serif} .mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}</style>',
        ]
        self.rect(0, 0, 1200, height, 'bg', radius=20)

    def color(self, value):
        return self.c.get(value, value)

    def rect(self, x, y, w, h, fill='panel', stroke=None, radius=12, opacity=1, dash=None):
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{self.color(fill)}" opacity="{opacity}"' + (f' stroke="{self.color(stroke)}" stroke-width="1.5"' if stroke else '') + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')

    def text(self, x, y, value, size=22, color='fg', weight=400, spacing=None, mono=False, anchor=None):
        attrs = (f' letter-spacing="{spacing}"' if spacing is not None else '') + (' class="mono"' if mono else '') + (f' text-anchor="{anchor}"' if anchor else '')
        self.parts.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{self.color(color)}"{attrs}>{escape(value)}</text>')

    def lines(self, x, y, lines, size=21, color='muted', leading=30):
        for i, line in enumerate(lines):
            self.text(x, y + i * leading, line, size, color)

    def path(self, d, color='line', width=2, arrow=False, dashed=False):
        marker = self.marker + ('-blue' if color == 'blue' else '')
        self.parts.append(f'<path d="{d}" fill="none" stroke="{self.color(color)}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"' + (f' marker-end="url(#{marker})"' if arrow else '') + (' stroke-dasharray="7 7"' if dashed else '') + '/>')

    def circle(self, x, y, r, fill='accent', stroke=None):
        self.parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{self.color(fill)}"' + (f' stroke="{self.color(stroke)}" stroke-width="2"' if stroke else '') + '/>')

    def wave(self, x, y, w, h, color='accent', n=48):
        for i in range(n):
            height = h * (0.16 + 0.84 * abs(math.sin(i * 1.37) * math.cos(i * 0.29)))
            self.rect(round(x + i * w / n, 2), round(y + (h - height) / 2, 2), round(w / n * .48, 2), round(height, 2), color, radius=2)

    def node(self, x, y, w, h, title, lines=(), accent=False, tag=None):
        self.rect(x, y, w, h, 'soft' if accent else 'panel', 'accent' if accent else 'line')
        self.text(x + 22, y + 37, title, 26, weight=700, spacing=-.6)
        self.lines(x + 22, y + 69, lines, 20, leading=27)
        if tag:
            self.text(x + 22, y + h - 18, tag, 17, 'accent', mono=True)

    def footer(self, text):
        self.path(f'M 48 {self.height - 57} H 1152')
        self.text(48, self.height - 25, text, 17, 'muted')
        self.text(1152, self.height - 25, 'AI PODCAST CLIPPER', 14, 'muted', spacing=1.2, anchor='end')

    def save(self, name, theme):
        path = OUT / f'{name}-{theme}.svg'
        path.write_text('\n'.join(self.parts + ['</svg>']) + '\n')
        print(path.name)


def hero(theme):
    c = Canvas(theme, 640, 'AI Podcast Clipper — Long form. Short cuts.', 'From a podcast episode to selected, speaker-aware vertical clips with burned-in captions. Concept illustration; not measured media.')
    c.rect(52, 43, 30, 30, 'accent', radius=6)
    c.rect(63, 50, 8, 16, 'bg', radius=2)
    c.text(96, 67, 'AI Podcast Clipper', 23, weight=700, spacing=-.4)
    c.text(1148, 66, 'From episode to first cut', 19, 'muted', anchor='end')
    c.text(50, 201, 'Long form.', 91, weight=800, spacing=-3.4)
    c.text(50, 310, 'Short cuts.', 91, 'accent', 800, -3.4)
    c.lines(56, 372, ['Find the moment. Follow the speaker.', 'Put the words in the frame.'], 25, leading=37)
    c.rect(56, 457, 268, 44, 'soft', radius=7)
    c.text(76, 486, 'AI-assisted. Ready to review.', 18, 'accent', 700)
    c.rect(626, 119, 518, 143, 'panel', 'line')
    c.text(648, 151, 'The source episode', 20, weight=600)
    c.wave(649, 177, 469, 55, n=64)
    c.rect(818, 171, 103, 68, 'none', 'accent', 4)
    c.path('M 870 264 V 283 M 713 305 V 283 H 1068 V 305', 'accent', arrow=False)
    for x, title, word, sub, h in [(642, 'Find', 'the idea.', 'Select a moment', 177), (816, 'Follow', 'the voice.', 'Reframe the cut', 210), (990, 'Keep', 'the words.', 'Burn in captions', 177)]:
        c.rect(x, 306, 154, h, 'soft' if x == 816 else 'panel', 'accent' if x == 816 else 'line', 10)
        c.text(x+16, 339, '9:16', 15, 'muted', mono=True)
        c.text(x+16, 387, title, 25, weight=700, spacing=-.5)
        c.text(x+16, 418, word, 24, 'accent', 700, -.5)
        c.wave(x+17, 436, 120, 21, n=18)
        c.text(x+77, 539, sub, 15, 'muted', anchor='middle')
    c.path('M 56 566 H 1144')
    for x, value, label in [(56, '30–60 seconds', 'validated clip duration'), (444, '1080 × 1920', 'vertical video output'), (849, 'Up to 5 clips', 'per processing request')]:
        c.text(x, 598, value, 23, weight=700, spacing=-.5)
        c.text(x, 623, label, 17, 'muted')
    c.save('hero', theme)


def features(theme):
    c = Canvas(theme, 594, 'Follow the speaker. Keep the words.', 'Tracking and caption schematics. A nonnegative highest smoothed face score selects a crop; no usable score selects the blurred-background fallback. Subtitles are grouped from word timings.')
    c.text(48, 62, 'Keep the speaker in frame.', 35, weight=750, spacing=-1)
    c.text(700, 62, 'Words, in time.', 35, weight=750, spacing=-1)
    c.rect(48, 101, 602, 293, 'panel', 'line')
    c.text(70, 132, 'Landscape source', 19, 'muted')
    c.path('M 70 335 H 625', width=1)
    for x, active in [(202, False), (468, True)]:
        c.rect(x-69, 158, 138, 187, 'soft' if active else 'bg', 'accent' if active else 'line', 3)
        c.circle(x, 212, 27, 'none', 'accent' if active else 'line')
        c.path(f'M {x-43} 304 V 291 Q {x-43} 258 {x} 258 Q {x+43} 258 {x+43} 291 V 304', 'accent' if active else 'line', 2)
        c.text(x, 376, 'Active speaker' if active else 'Other face', 18, 'accent' if active else 'muted', anchor='middle')
    c.rect(396, 145, 145, 211, 'none', 'accent', 2, dash='7 6')
    c.path('M 552 245 H 677', 'accent', arrow=True)
    c.rect(700, 101, 244, 348, 'soft', 'accent')
    c.text(722, 135, 'Vertical output', 18, 'muted')
    c.wave(725, 175, 194, 63, n=27)
    c.text(722, 299, 'A thought', 35, weight=750, spacing=-1)
    c.text(722, 342, 'worth', 35, weight=750, spacing=-1)
    c.text(722, 385, 'sharing.', 35, 'accent', 750, -1)
    c.path('M 960 273 H 1145', width=1)
    for x, y, w in [(970, 250, 45), (1020, 230, 58), (1085, 245, 47)]:
        c.rect(x, y, w, 18, 'accent', radius=3)
    c.lines(970, 315, ['Word-aligned', 'timestamps.', 'Up to five words', 'per caption.'], 19, leading=27)
    c.lines(48, 439, ['No usable face score?', 'Center the source over a blurred background.'], 22, 'muted', 31)
    c.text(700, 493, 'Sample caption · burned into the MP4', 19, 'muted')
    c.footer('Schematic illustration. The production renderer uses real video frames and aligned transcript words.')
    c.save('features', theme)


def workflow(theme):
    c = Canvas(theme, 353, 'From upload to review', 'Upload directly to S3, queue a credit-checked job, process on Modal, then manually refresh to review signed clip playback.')
    c.text(48, 58, 'One upload. Four handoffs.', 35, weight=750, spacing=-1)
    steps = [('1', 'Upload', ['Browser → S3', 'Presigned MP4 upload']), ('2', 'Queue', ['Inngest checks credits', 'and calls the worker']), ('3', 'Process', ['Modal transcribes,', 'reframes, and captions']), ('4', 'Review', ['Refresh the dashboard', 'Preview / download'])]
    for i, (number, title, lines) in enumerate(steps):
        x = 48 + i * 283
        c.rect(x, 98, 255, 169, 'soft' if i == 2 else 'panel', 'accent' if i == 2 else 'line')
        c.text(x+20, 130, number, 18, 'accent', 700)
        c.text(x+20, 169, title, 29, weight=750, spacing=-.8)
        c.lines(x+20, 208, lines, 19, leading=27)
        if i < 3:
            c.path(f'M {x+258} 181 H {x+278}', 'accent', arrow=True)
    c.footer('The web request hands off the work. Inngest waits for Modal before it records the outputs.')
    c.save('workflow', theme)


def architecture(theme):
    c = Canvas(theme, 1040, 'System architecture — control, media, and payment paths', 'Browser exchanges media directly with S3 and requests with Next.js. Next.js uses Prisma and dispatches Inngest. Credit-gated Inngest calls the bearer-authenticated Modal worker, lists S3 outputs and persists records. Modal uses S3 and Gemini. Stripe sends verified payment webhooks to Next.js.')
    c.text(48, 61, 'A web workflow. A GPU pipeline.', 38, weight=750, spacing=-1.2)
    c.text(48, 97, 'Control travels through the app. Media travels through S3.', 23, 'muted')
    c.node(48, 158, 286, 128, 'Browser', ['Upload · preview · download'])
    c.node(448, 158, 294, 128, 'Next.js 15', ['Auth · Server Actions · UI'])
    c.node(855, 158, 297, 128, 'Stripe', ['One-time Checkout'])
    c.path('M 335 209 H 442', 'accent', arrow=True)
    c.text(390, 196, 'requests', 16, 'muted', anchor='middle')
    c.path('M 448 252 H 340', 'line', arrow=True)
    c.text(390, 275, 'signed URLs', 16, 'muted', anchor='middle')
    c.path('M 744 209 H 849', 'accent', arrow=True)
    c.text(798, 195, 'Checkout', 16, 'muted', anchor='middle')
    c.path('M 855 252 H 749', 'blue', arrow=True)
    c.text(798, 276, 'webhook', 16, 'blue', anchor='middle')
    c.path('M 700 289 V 345 H 1004 V 400', 'accent', arrow=True)
    c.text(866, 332, 'Prisma', 18, 'muted', anchor='middle')
    c.node(448, 407, 294, 158, 'Inngest', ['Check credits → process', 'Discover clips → persist'], True, 'one run / user')
    c.path('M 594 289 V 400', 'accent', arrow=True, dashed=True)
    c.text(574, 345, 'event', 18, 'muted', anchor='end')
    c.path('M 744 477 H 849', 'accent', arrow=True)
    c.text(797, 460, 'read/write', 16, 'muted', anchor='middle')
    c.node(48, 407, 286, 158, 'AWS S3', ['Original MP4 + clip MP4s', 'Stored under UUID prefix'])
    c.path('M 190 288 V 400', 'accent', arrow=True)
    c.lines(210, 330, ['Direct PUT upload', 'GET playback'], 17, leading=25)
    c.path('M 446 477 H 340', 'accent', arrow=True)
    c.text(392, 461, 'list outputs', 16, 'muted', anchor='middle')
    c.node(448, 704, 294, 159, 'Modal · L40S', ['WhisperX · active speaker', 'Vertical render · subtitles'], True, 'Python 3.12 · CUDA')
    c.path('M 594 568 V 697', 'accent', arrow=True)
    c.lines(615, 605, ['Credits > 0', 'POST s3_key + bearer token', 'Wait for HTTP completion'], 17, leading=25)
    c.path('M 446 774 H 190 V 572', 'accent', arrow=True)
    c.lines(213, 662, ['Download source', 'Upload rendered clips'], 18, leading=27)
    c.node(855, 704, 297, 159, 'Gemini API', ['Transcript in', 'Timestamp proposals out'])
    c.path('M 744 776 H 849', 'accent', arrow=True)
    c.text(797, 757, 'select', 17, 'muted', anchor='middle')
    c.node(855, 407, 297, 158, 'PostgreSQL', ['Users · uploads · clips', 'Credits · paid-event IDs'])
    c.path('M 48 916 H 1152')
    c.path('M 48 945 H 91', 'accent', arrow=True)
    c.text(107, 951, 'HTTP / storage / database operations', 18, 'muted')
    c.path('M 536 945 H 579', 'accent', arrow=True, dashed=True)
    c.text(595, 951, 'Event dispatch', 18, 'muted')
    c.path('M 847 945 H 890', 'blue')
    c.text(906, 951, 'Payment callback', 18, 'muted')
    c.footer('Logical service view. Arrows label requests; media reads return bytes over the same storage connection.')
    c.save('architecture', theme)


def pipeline(theme):
    c = Canvas(theme, 1012, 'The AI and media pipeline', 'The transcript feeds both Gemini selection and caption timing. Validated intervals produce up to five cuts. Every cut is independently face-tracked, active-speaker scored, vertically rendered, captioned and uploaded.')
    c.text(48, 62, 'One transcript. Two jobs.', 39, weight=750, spacing=-1.2)
    c.text(48, 99, 'Context for the cut. Timing for the captions.', 24, 'muted')
    c.node(48, 144, 310, 131, 'Extract audio', ['Source MP4 → 16 kHz mono', 'FFmpeg · PCM audio'])
    c.node(445, 144, 310, 131, 'Transcribe + align', ['WhisperX large-v2 · CUDA', 'English word timestamps'], True)
    c.node(842, 144, 310, 131, 'Propose moments', ['Gemini reads the transcript', 'Returns start / end JSON'])
    c.path('M 361 210 H 438', 'accent', arrow=True)
    c.path('M 758 210 H 835', 'accent', arrow=True)
    c.node(842, 366, 310, 151, 'Validate intervals', ['Finite, in-bounds timestamps', '30–60s · first five valid'])
    c.path('M 996 278 V 359', 'accent', arrow=True)
    c.text(1018, 325, 'proposals', 18, 'muted')
    c.rect(48, 348, 707, 169, 'soft', radius=12)
    c.text(72, 386, 'Selection is language-led.', 27, weight=700, spacing=-.6)
    c.lines(72, 422, ['The prompt asks for complete, non-overlapping Q&A / stories.', 'The code independently checks duration and timestamp bounds.', 'No valid moment can mean no clip output.'], 20, leading=30)
    c.rect(48, 570, 1104, 290, 'none', 'line', 15)
    c.text(600, 609, 'For each selected moment', 25, weight=700, spacing=-.6, anchor='middle')
    c.node(72, 643, 301, 176, 'Cut + track', ['FFmpeg segment extraction', 'S3FD face tracks', 'LR-ASD speaker scores'])
    c.node(461, 643, 301, 176, 'Reframe', ['Usable face → speaker crop', 'Otherwise → blurred fill', '1080 × 1920 · 25 fps'])
    c.node(850, 643, 278, 176, 'Caption + upload', ['Word-timed ASS captions', 'FFmpeg burns subtitles', 'Clip MP4 → S3'])
    c.path('M 996 520 V 544 H 222 V 635', 'accent', arrow=True)
    c.path('M 376 728 H 454', 'accent', arrow=True)
    c.path('M 765 728 H 843', 'accent', arrow=True)
    c.path('M 600 278 V 298 H 24 V 886 H 989 V 825', 'accent', arrow=True, dashed=True)
    c.text(884, 912, 'Aligned words → caption timings', 19, 'accent', anchor='middle')
    c.text(48, 912, 'Speaker detection uses audio + face frames, independently of Gemini.', 19, 'muted')
    c.footer('The prompt requests non-overlap and sentence boundaries; the validator does not independently enforce them.')
    c.save('pipeline', theme)


def data_flow(theme):
    c = Canvas(theme, 598, 'What the application stores', 'S3 persists original and rendered media. Prisma persists users, uploads, clips and payment deduplication. Intermediate transcripts, frames, scores and subtitles are temporary. Torch weights use a separate Modal cache volume.')
    c.text(48, 62, 'Media in S3. Records in Postgres.', 38, weight=750, spacing=-1.1)
    c.rect(48, 105, 441, 329, 'panel', 'line')
    c.text(74, 146, 'S3 · one UUID prefix', 26, weight=700, spacing=-.6)
    c.text(74, 190, '<uuid>/', 23, 'accent', mono=True)
    for y, label in [(235, 'original.mp4'), (279, 'clip_0.mp4'), (323, 'clip_1.mp4'), (367, '… clip_4.mp4')]:
        c.path(f'M 92 {y-16} V {y-7} H 112', width=1.5)
        c.text(128, y, label, 23, mono=True)
    c.text(74, 407, 'Up to five rendered clips per request', 19, 'muted')
    c.rect(535, 105, 617, 329, 'panel', 'line')
    c.text(561, 146, 'Prisma · product records', 26, weight=700, spacing=-.6)
    for x, label, detail in [(561, 'User', 'credits'), (759, 'UploadedFile', 's3Key · status'), (973, 'Clip', 's3Key')]:
        w = 172 if label != 'Clip' else 151
        c.rect(x, 185, w, 96, 'soft', radius=8)
        c.text(x+15, 220, label, 22, weight=700, spacing=-.6)
        c.text(x+15, 254, detail, 17, 'muted', mono=True)
    c.path('M 736 229 H 752', 'accent', arrow=True)
    c.path('M 934 229 H 966', 'accent', arrow=True)
    c.path('M 646 283 V 311 H 1048 V 287', 'accent', arrow=True)
    c.text(841, 337, 'Clips also belong directly to a user', 19, 'muted', anchor='middle')
    c.path('M 561 357 H 1124', width=1)
    c.text(561, 391, 'ProcessedStripeEvent', 21, weight=700)
    c.text(561, 417, 'Event-ID deduplication for paid checkout webhooks', 18, 'muted')
    c.rect(48, 456, 1104, 64, 'soft', radius=8)
    c.text(70, 482, 'Temporary on Modal', 20, weight=700)
    c.text(70, 507, 'Transcript · face tracks · scores · frames · ASS subtitles     |     Torch cache: separate persistent volume', 17, 'muted')
    c.footer('Product data relations only. Authentication tables and the unused Post model are omitted for clarity.')
    c.save('data-flow', theme)


if __name__ == '__main__':
    for theme in THEMES:
        for draw in [hero, features, workflow, architecture, pipeline, data_flow]:
            draw(theme)
