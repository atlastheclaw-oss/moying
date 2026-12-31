#!/usr/bin/env python3
"""《墨影重叠》批量图片生成脚本 — Pollinations.ai 免费 API"""

import os
import sys
import time
import random
import urllib.request
import urllib.parse

OUTDIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "images")
os.makedirs(OUTDIR, exist_ok=True)

STYLE = "cyberpunk Chinese ink painting style, neon blue and purple color palette with traditional ink wash textures, cinematic lighting, detailed, moody atmosphere"

# 场景：(文件名, prompt)
SCENES = [
    ("01-xian-cityscape", f"Vast aerial view of futuristic Xi'an China at night 2046, ancient city walls transformed into quantum relay circuits glowing dim blue pulses, entire city like a massive microchip on plain, bronze-tinted light pollution, {STYLE}"),
    ("02-qin-warriors", f"Full-scale holographic Qin dynasty terracotta warriors on Xi'an Drum Tower eaves at night, 3-meter tall translucent blue projections holding halberds, empty black eyes, cyberpunk hologram, ancient armor with glowing circuits, eerie, {STYLE}"),
    ("03-cyber-street", f"Bustling night market street futuristic Xi'an, neon signs casting blue purple light on BBQ steam, holographic AR menu fragments floating, vendor selling LED-eyed terracotta figurines, cyberpunk Chinatown, {STYLE}"),
    ("04-lin-mo", f"32-year-old Chinese man in worn black windbreaker walking alone on neon cyberpunk street at night, hood low, headphones, introverted posture, surrounded by holographic ads, moody blue purple, {STYLE}"),
    ("05-lingjing-tower", f"42-story black glass skyscraper at night, facade with electrochromic film glowing deep indigo blue alert, tower like massive digital monolith, futuristic corporate HQ, ominous, {STYLE}"),
    ("06-blood-corridor", f"Sterile white laboratory corridor, two guards in full hazmat suits at end, contamination mats on floor, cold fluorescent harsh shadows, P4 biohazard lab entrance, clinical horror, {STYLE}"),
    ("07-nano-human", f"Stainless steel lab table with mound of silver-gray metallic nanoparticles in vague human silhouette, particles glimmering dark red ember glow, adult-sized, surreal disturbing nanotech horror, {STYLE}"),
    ("08-gongshu", f"64-year-old Chinese man immaculate white hair white lab coat, eyes fixed with religious devotion off-camera, cold calculating expression, chief scientist, dramatic side lighting portrait, {STYLE}"),
    ("09-mojia-diagram", f"Holographic display intricate ancient Chinese mechanical diagram, gears levers springs rotating assembling in air, massive circular structure 7 nested concentric rings spinning, script between oracle bone and binary, {STYLE}"),
    ("10-blackout", f"Futuristic city skyline going dark, lights dying in spreading wave from central point, emergency power flickering failing, buildings silhouetted dark sky, massive blackout cyberpunk city, dramatic contrast, {STYLE}"),
    ("11-evidence", f"Four transparent evidence bags on metal table windowless room: shattered smartphone, headphones with gray powder, ID badge, worn notebook, forensic display, cold clinical, {STYLE}"),
    ("12-notebook-closeup", f"Close-up handwritten notebook page tiny cramped Chinese characters describing anomalous quantum signal, scientific notes desperate handwriting, pen on page, dim warm lamplight, intimate unsettling, {STYLE}"),
    ("13-awaken-ghost", f"Notebook page with Chinese characters heavily underlined twice pressing hard into paper, beside it circle with 7 concentric rings and black dot center, dramatic closeup, ominous red blue, {STYLE}"),
    ("14-cafe", f"24-hour cafe at 1AM walls covered ancient Chinese coin rubbings, lone man at table with open notebook, cold AC visible, empty except one customer, warm amber interior cold blue exterior, contemplative, {STYLE}"),
    ("15-father-name", f"Weathered notebook page showing name in ink, old 2006 archaeological report visible beneath, man's hand trembling slightly on page, emotional discovery, warm sepia mixed cold blue ambient, {STYLE}"),
    ("16-encrypted-msg", f"Smartphone screen glowing darkness showing encrypted Chinese message dissolving like digital particles, anonymous sender mysterious urgent, neon blue screen glow reflecting on face, {STYLE}"),
    ("17-warriors-turn", f"Holographic Qin terracotta warriors on city wall at dawn, all simultaneously turning heads left toward distant mountains, empty black eyes eerily directed, subtle disturbing, pale dawn light ominous, {STYLE}"),
    ("18-lu-han", f"29-year-old sharp-eyed Chinese woman detective crouching beside silver-gray nanoparticle remains on lab floor, portable spectrometer, tactical clothing, intense focused, forensic investigation, {STYLE}"),
    ("19-old-photo", f"Faded yellowed 2026 photograph three men at archaeological dig site before cave entrance Qinling Mountains, vintage film photography, nostalgic mysterious, {STYLE}"),
    ("20-tianzhi-notebook", f"Worn leather notebook opened title page Chinese character written large in red ink, pages filled ancient diagrams mixing oracle bone script with binary patterns, mysterious sacred, red blue contrast, {STYLE}"),
    ("21-bone-program", f"Conceptual image ancient human bones integrated circuit board patterns, Chinese characters floating describing program written on bones over 2000 years ago, quantum data streams through skeletal structure, surreal sci-fi, {STYLE}"),
    ("22-retro-pod", f"Futuristic quantum regression pod sleek white capsule glowing blue circuitry, man silhouette visible through semi-transparent door, quantum sensor patches on temples, high-tech lab, clinical blue white, {STYLE}"),
    ("23-reality-shatter", f"Reality shattering like kaleidoscope, fragments different scenes ancient city walls palaces deserts starry sky rotating merging into vortex, consciousness falling through dimensions, psychedelic surreal, {STYLE}"),
    ("24-dune-funeral", f"Vast sand dunes blood-red sunset sky, distant black funeral procession moving slowly across desert, Qin dynasty era silk banners fluttering, epic cinematic wide shot, desolate majestic, {STYLE}"),
    ("25-juzi-hands", f"Close-up rough weathered hands calluses small scars, coarse black hemp clothing, short sword waist with Mohist symbol sheath, small mechanical components leather belt, ancient warrior-scholar, dramatic desert light, {STYLE}"),
    ("26-gongshu-yan", f"Young man early 20s delicate features heavy eyes, Mohist black hemp clothing, palm-sized bronze device intricate gears linkages at waist, ancient Chinese engineer, warm golden desert light, {STYLE}"),
    ("27-juzi-speech", f"Two ancient Chinese men atop vast sand dune sunset, one weathered warrior-scholar other young engineer, deep philosophical conversation, distant funeral procession below, epic scale, golden hour, {STYLE}"),
    ("28-three-parts", f"Conceptual triptych three ancient sealing methods: bamboo scrolls mixed imperial documents, DNA helix glowing encoded data, deep underground chamber 9 layers mechanical locks, ancient meets quantum, mystical blue gold, {STYLE}"),
    ("29-wake-up", f"Man jolting awake inside quantum pod, nosebleed streaming, pod inner walls covered fine cracks forming ancient Chinese mechanical diagrams, sweat-drenched disoriented, dramatic overhead light, visceral shocking, {STYLE}"),
    ("30-nano-warning", f"Inner wall quantum pod silver-gray nanoparticles self-assembling into Chinese characters forming warning message, particles arranging organically like living calligraphy, eerie silver glow dark surface, {STYLE}"),
    ("31-confrontation", f"Dimly lit P4 laboratory 3AM, woman detective sitting across man at metal table, handgun on table finger near trigger guard, tense atmosphere cold blue fluorescent, film noir, {STYLE}"),
    ("32-wang-jianguo", f"Holographic autopsy report projection showing human body flattened emptied all organs bones, only skin remaining, disturbing medical visualization, ghostly blue hologram dark room, horror, {STYLE}"),
    ("33-expedition-2026", f"Group photo 2026 archaeological expedition team standing before cave entrance Qinling Mountains, vintage film photography, handwritten label on photo border, historical mystery, {STYLE}"),
    ("34-convenience-store", f"Two people corner 24-hour convenience store 3AM, two cups cold coffee on table, neon signs through window, secret planning conversation, intimate tense, fluorescent mixed neon glow, {STYLE}"),
    ("35-jammer", f"Tiny device resembling Bluetooth earpiece with visible micro-antenna array, held between fingers, signal jammer, macro closeup, cyberpunk gadget, cool blue technical lighting, {STYLE}"),
    ("36-underground-7", f"Elevator platform descending deep shaft 120 meters underground, door opening revealing ancient damp earth darkness, transition sterile modern lab to primordial underground, dramatic lighting contrast, {STYLE}"),
    ("37-bronze-sphere", f"Massive 20-meter bronze sphere floating circular underground chamber, surface covered thousands bronze plates engraved intricate ancient Chinese mechanical patterns, sphere pulsing heartbeat, blue light flowing engravings, awe-inspiring scale, {STYLE}"),
    ("38-juzi-projection", f"Inside massive bronze sphere perfect spherical chamber pulsing bronze patterns walls, semi-transparent holographic ancient Chinese warrior-scholar floating center, ghostly sacred, quantum meets ancient ritual, {STYLE}"),
    ("39-gongshu-appear", f"Elderly man simple gray traditional Chinese robe standing secondary entrance inside massive bronze sphere, expression patient satisfaction after decades waiting, calm terrifying, dramatic rim lighting, {STYLE}"),
    ("40-nano-world", f"Conceptual microscopic nanoparticles flowing through human blood vessels, billions tiny dormant metal particles inside human body, medical visualization meets sci-fi, red blue microscopic view, sinister beauty, {STYLE}"),
    ("41-syringe", f"Small syringe filled dark silver metallic liquid, nanoparticles suspended solution, held by elderly hand, liquid shimmering otherworldly glow, ominous offering, closeup dark background, {STYLE}"),
    ("42-father-truth", f"Elderly man face half shadow confessing younger man, emotional weight revealing terrible truth about father's fate, dramatic chiaroscuro inside bronze sphere chamber, grief anger, {STYLE}"),
    ("43-neck-needle", f"Close-up back of man's neck where thin bronze spike from wall surface silently pierced skin, silver nanoparticles visibly entering bloodstream, wall bronze patterns glowing, betrayal violation, macro medical horror, {STYLE}"),
    ("44-shotgun", f"Determined Chinese woman pulling pump-action shotgun from car trunk, looking up at skyscraper exterior wall covered power conduits, running toward it, action movie energy, dramatic low angle night, {STYLE}"),
    ("45-consciousness-war", f"Abstract consciousness battle inside human body, silver nanoparticles attacking neural pathways while golden ancestral memories form defensive barriers, internal biological warfare, surreal medical art, {STYLE}"),
    ("46-choice-flashback", f"Flashback silhouette ancient Mohist Grand Master on sand dunes sunset, golden aura, glowing calligraphy around him, philosophical epic, {STYLE}"),
    ("47-consciousness-leave", f"Single point of light floating absolute void, human consciousness in infinite darkness, minimalist profound, loneliest image, tiny warm light vast cold darkness, existential, {STYLE}"),
    ("48-tianzhi-network", f"Infinite network billions light points connected trillion threads across dark void, each point human consciousness, cosmic web potential connections, blue purple nebula structure, cosmic scale, {STYLE}"),
    ("49-three-lights", f"Three distinct light sources center cosmic network: cold metallic white, deep amber ancient, new warm blue approaching, three consciousnesses facing each other quantum space, trinity confrontation, {STYLE}"),
    ("50-emperor-ghost", f"Amber-golden light forming vague silhouette ancient Chinese emperor in quantum space, divine yet cold, digital ghost evolved 2255 years, godlike terrifying, imperial presence in void, {STYLE}"),
    ("51-admin-access", f"Human consciousness merging with core vast network, gaining administrator access, code and ancient symbols swirling central light point, moment ultimate power, blue gold energy vortex, climactic, {STYLE}"),
    ("52-broadcast", f"Broadcast wave rippling outward central consciousness to billions dormant nodes cosmic network, Chinese calligraphy text expanding as light waves, most important question in human history, {STYLE}"),
    ("53-power-cut", f"Three muzzle flashes shotgun rapid succession hitting power conduits building exterior, sparks flying, moment cutting power world-changing machine, action consequence, explosive orange dark night, {STYLE}"),
    ("54-network-collapse", f"Cosmic network billions light points collapsing, lights going out one by one like stars fading at dawn, connections dissolving nothing, end 2255-year dream, beautiful destruction, melancholy blue fading black, {STYLE}"),
    ("55-gongshu-death", f"Single light point fading infinite darkness, faint calligraphy visible, end of an era, quiet death in void, one fading amber light, melancholy poetic, {STYLE}"),
    ("56-ruins-wake", f"Shattered bronze sphere ruins, fragments scattered underground floor, man lying among debris, woman reaching down to pull him up, aftermath cataclysm, dusty dim lighting, survival exhaustion, {STYLE}"),
    ("57-daybreak", f"Two people walking out underground facility into dawn light, futuristic city background all electronics dead dark, new morning silence after storm, warm golden dawn breaking quiet city, {STYLE}"),
    ("58-village-7years", f"Small mountain village Qinling Mountains 7 years later no electricity, children playing handmade wooden bamboo mechanical toys windmills slingshots, rustic pastoral, warm sunlight, peaceful hopeful, {STYLE}"),
    ("59-crossbow-boy", f"Young Chinese boy holding palm-sized wooden miniature crossbow he made, man smiling pointing trigger mechanism giving advice, passing down ancient mechanical knowledge, warm afternoon light, heartwarming, {STYLE}"),
    ("60-quantum-glow", f"Extreme close-up young boy eye, deep in pupil faint blue quantum glow flickers like newly lit star, hint something ancient may still be alive, mysterious hopeful, macro photography, final image, {STYLE}"),
]


def generate_image(filename, prompt, num, total, max_retries=3):
    outpath = os.path.join(OUTDIR, f"{filename}.jpg")
    if os.path.exists(outpath):
        print(f"[{num}/{total}] ⏭️  已存在: {filename}.jpg")
        return True

    encoded = urllib.parse.quote(prompt)
    seed = random.randint(1, 999999)
    url = f"https://image.pollinations.ai/prompt/{encoded}?width=1920&height=1080&nologo=true&seed={seed}"

    for attempt in range(max_retries):
        print(f"[{num}/{total}] 🎨 生成中: {filename}.jpg (尝试 {attempt+1}/{max_retries}) ... ", end="", flush=True)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=180) as resp:
                data = resp.read()
                if len(data) > 10000:
                    with open(outpath, "wb") as f:
                        f.write(data)
                    print(f"✅ ({len(data)//1024}KB)")
                    return True
                else:
                    print(f"❌ (文件太小: {len(data)}B)")
        except urllib.error.HTTPError as e:
            if e.code == 429:
                wait = 60 * (attempt + 1)
                print(f"⏳ 速率限制，等待 {wait}s...")
                time.sleep(wait)
                continue
            print(f"❌ (HTTP {e.code})")
        except Exception as e:
            print(f"❌ ({e})")

        if attempt < max_retries - 1:
            time.sleep(10)

    return False


def main():
    print("=" * 50)
    print("  《墨影重叠》赛博水墨风图片批量生成")
    print(f"  共 {len(SCENES)} 张 | 输出目录: {OUTDIR}")
    print("=" * 50)
    print()

    # 支持从指定序号开始
    start = int(sys.argv[1]) if len(sys.argv) > 1 else 1

    success = 0
    fail = 0
    total = len(SCENES)

    for i, (filename, prompt) in enumerate(SCENES):
        num = i + 1
        if num < start:
            continue
        if generate_image(filename, prompt, num, total):
            success += 1
        else:
            fail += 1
        time.sleep(90)  # 避免触发速率限制

    print()
    print("=" * 50)
    print(f"  完成！成功: {success} / 失败: {fail} / 总计: {total}")
    print(f"  输出目录: {OUTDIR}")
    print("=" * 50)


if __name__ == "__main__":
    main()
