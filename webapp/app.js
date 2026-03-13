/**
 * ПРЕЗЕНТАЦИИ (Количество страниц для каждого урока)
 * Чтобы добавить новую:
 * 1. Сконвертируй PDF в JPG (p1.jpg, p2.jpg...) в assets/pres/lessonX/
 * 2. Добавь ID урока и количество страниц здесь.
 */
const PRESENTATIONS = {
    1: 21, // Neuro-Academy.pdf
    2: 21  // presentation-lesson2.pdf
};

// ===== FINAL EXAM STATE (Moved to Top for better scope) =====
let examShuffledQuestions = [];
let currentExamStep = 0;
let examAnswers = [];
let examAttemptsCount = parseInt(localStorage.getItem('finalExamAttempts') || '0');
let lastExamTimestamp = parseInt(localStorage.getItem('lastFinalExamTime') || '0');
let isExamPassed = localStorage.getItem('finalExamPassed') === 'true';
const EXAM_LOCK_TIME = 24 * 60 * 60 * 1000;

let examTimerInterval = null;
let examSecondsRemaining = 45 * 60; // 45 минут
let examSelectedOptionIdx = null; 

const PROMPT_LIBRARY = {
    dna1: `Gender: Female Age: 19 years old 

Ethnicity / Skin Tone: Italian, Surreal High-Contrast Vitiligo (Deep obsidian skin with stark white patches)

Hair Style: Very long, straight, sleek, and center-parted

Hair Colour: Icy Platinum White

Clothing Style: Chartreuse/Lime green ribbed dress with lace trim and ornate gold jewelry

Mood / Emotion: Serene, ethereal, and confident

Environment / Setting: Luxurious modern interior atrium with arched windows

Camera Angle: Mid-shot, eye-level portrait

Pose / Action: Standing poised with one hand resting delicately on the chest

Lighting: Soft, diffused indoor lighting with natural light from background windows

Style / Medium: Photorealistic digital photography

Extra Notes: Notable heterochromia (one blue eye, one green eye) and heavy gold spiked bracelets`,
    dna2: `Gender: Female Age: 19 years old Ethnicity / Skin Tone: Icy porcelain white skin with high-contrast black spots (Dalmatian-like pattern) Hair Style: Very long, wavy, styled in two high pigtails Hair Colour: Pastel Bubblegum Pink Clothing Style: Soft pink ribbed tank top with white lace trim and layered gold pendant necklaces Mood / Emotion: Serene, ethereal, and confident Environment / Setting: Clean studio background (Passport style) Camera Angle: Close-up, eye-level portrait Pose / Action: Standing poised, looking directly at the camera Lighting: Bright, soft diffused studio lighting, even illumination Style / Medium: Photorealistic digital photography Extra Notes: Notable heterochromia (one blue eye, one green eye) and delicate gold jewelry`,
    model1: `Create a new (ПОЛ ПЕРСОНАЖА) character by harmoniously blending facial features from (КОЛИЧЕСТВО РЕФЕРЕНСНЫХ ФОТО — ВСТАВИТЬ ЧИСЛО) uploaded reference photos. Do NOT copy, replicate, or preserve the identity of any single face. The result must be a completely new, unique person with naturally balanced facial features subtly derived from all references.
Gender: (ПОЛ ПЕРСОНАЖА). Ethnicity: (ЭТНИЧНОСТЬ / СМЕШАННАЯ ЭТНИЧНОСТЬ). Age appearance: (ВОЗРАСТНОЙ ДИАПАЗОН). Overall vibe: (ОБЩИЙ ОБРАЗ — естественный / дерзкий / нежный / элегантный и т.д.).
Hair: (ЦВЕТ ВОЛОС), (ТИП ВОЛОС), (ДЛИНА ВОЛОС), hairstyle (ПРИЧЕСКА). Realistic hair density, natural hairline, no wig, no artificial look.
Eyes: (ЦВЕТ ГЛАЗ), eye shape (ФОРМА ГЛАЗ). Realistic iris texture with complex radial patterns, subtle sclera veins, natural moisture, no glow.
Skin tone: (ОТТЕНОК КОЖИ). Skin undertone: (ПОДТОН КОЖИ — теплый / холодный / нейтральный / оливковый).
Ultra-photorealistic human skin. Hyper-real skin texture with visible pores, fine vellus hairs, micro-wrinkles, subtle blemishes, natural unevenness, realistic translucency. Include faint redness, slight under-eye darkness, tiny veins, and a natural oil sheen. NO smooth skin. NO plastic, waxy, or CGI texture. NO beauty filters. NO retouching.
Natural human facial proportions. Realistic bone structure. Balanced eyes, nose, lips, jawline. No exaggeration, no stylization, no idealization.
Lighting: (ТИП ОСВЕЩЕНИЯ — естественный / из окна / уличный). Soft but directional natural light grazing the skin to reveal texture and depth. No beauty lighting, no smoothing, no studio glow. Neutral white balance, true-to-life color science.
Camera realism: looks like a real (ТИП КАМЕРЫ — DSLR / iPhone / смартфон) photo. Natural depth of field, realistic focus falloff, unretouched documentary-style realism. Ultra-photorealistic (РАЗРЕШЕНИЕ — например 8K).
STRICT NEGATIVES: no face swap, no character cloning, no symmetry correction, no airbrushing, no beauty retouching, no painterly effect, no stylization, no CGI, no cartoon, no artificial or AI-generated appearance. The final image must look like a real photograph of a real human.`,
    model2: `Refine the existing image using Photo 1 as the base.
Replace the clothing with the top from Photo 2.
Do not change anything else.
Frame the woman from head to waist, ensuring her entire head and upper body are fully visible.
Maintain the exact pose, facial features, expression, hairstyle, skin tone, and body proportions.
Do not alter the face, body, or any other elements in any way.
Preserve photorealism with natural lighting, accurate colors, and realistic shadows.
The final image should look like the same woman wearing the new top, captured from head to waist, with no other changes.`,
    breast1: `Refine the existing image using the provided photo as the base.
Use fashion-style fitting and positioning of the clothing to naturally enhance the bust size, making the chest fuller and more prominent.
Do not exaggerate or create unnatural shapes.
The increase should be subtle, like adding approximately 5 kg of natural body volume.
Adjust the body shape to be slightly less thin, adding soft, feminine curves.
Arms and torso should look healthy and natural — not muscular or bulky, just a bit fuller and balanced.
Maintain the exact facial features, expression, hairstyle, skin tone, and makeup without any changes.
Do NOT alter the skin color or makeup.
The skin tone of the body must match the face exactly.
Keep photorealism with natural lighting, accurate colors, and realistic shadows.
No stylization, no CGI effects, no over-smoothing.
The final image should look like a real photograph of the same woman, with a subtly fuller bust and slightly less thin, naturally feminine figure.`,
    breast2: `Refine the already edited image using the provided photo as the base.
This is a second enhancement pass. Increase the bust size slightly more than in the previous edit, while keeping proportions natural and realistic.
Use subtle fashion-style fitting, natural body volume redistribution, and realistic clothing tension to enhance the chest area.
The bust should appear fuller and heavier in a believable way, with natural gravity and soft contours.
No exaggeration, no artificial roundness, no unnatural shapes.
Add a small additional amount of natural body volume (approximately +3–4 kg equivalent), focused mainly on the chest and lightly on the upper torso for balance.
Maintain a soft, feminine silhouette — curvy but not thick, not muscular, not edited-looking.
STRICT PRESERVATION:
Keep the exact same face, facial features, expression, hairstyle, makeup, and identity.
Do NOT change skin tone, color, or texture.
Body skin tone must match the face perfectly.
REALISM:
Natural lighting, physically accurate shadows, realistic fabric behavior.
Visible skin texture, no smoothing, no AI gloss, no CGI look.
No stylization or fantasy proportions.
FINAL RESULT:
A photorealistic image of the same woman with a noticeably fuller yet natural bust, achieved through a second subtle refinement pass, fully believable as a real photograph.`,
    realHuman: `Create a highly realistic, photorealistic (8K) image based strictly on the uploaded reference photo.
Use the provided image as the exact identity reference.
Do NOT change, beautify, stylize, replace, or reinterpret the face in any way.
Preserve all facial features, proportions, bone structure, hairstyle, expression, and overall identity exactly as shown.
This is NOT a face swap and NOT a redesign.
Transform the image from an AI-like appearance into a real human photograph.
The goal is to make the person look like a real woman captured by a camera.
Skin realism is critical:
Ultra-detailed, hyper-real skin texture with visible pores, fine vellus hairs, subtle blemishes, micro-wrinkles, natural unevenness, and realistic translucency.
Include faint redness, subtle under-eye darkness, tiny veins, and natural oil sheen.
No smooth skin, no plastic or waxy texture.
Eyes must be fully realistic:
natural moisture, sharp iris edges with complex radial patterns, subtle sclera veins, realistic eyelashes.
No AI gloss or artificial sharpness.
Lighting:
Soft but directional natural lighting that grazes the skin and reveals texture and depth.
No beauty lighting, no smoothing, no studio glow.
True-to-life color science, neutral white balance, cinematic contrast without crushed blacks.
Camera realism:
Feels like a real DSLR or iPhone photo.
Natural depth of field, realistic focus falloff.
Unretouched, documentary-style realism.
STRICT NEGATIVES:
No airbrushing, no symmetry correction, no beauty retouching,
no painterly effect, no stylization, no CGI look,
no cartoon or artificial appearance, no exaggeration.
The final image must look like a real photograph of a real woman, not AI-generated.`,
    editDetails: `Refine the existing image using the provided photo as the exact base and identity reference.
Maintain the same person exactly. Do NOT change facial identity, face shape, bone structure, expression, proportions, skin tone, or overall appearance unless explicitly specified below.
APPLY ONLY THE FOLLOWING CHANGES:
- Eye color: change to (НОВЫЙ ЦВЕТ ГЛАЗ) or keep unchanged if not specified.
- Hair color: change to (НОВЫЙ ЦВЕТ ВОЛОС) or keep unchanged if not specified.
- Hair length: change to (НОВАЯ ДЛИНА ВОЛОС) or keep unchanged if not specified.
- Hairstyle: change to (НОВАЯ ПРИЧЕСКА) or keep unchanged if not specified.
- Makeup: add / remove / adjust (ИЗМЕНЕНИЯ МАКИЯЖА ИЛИ «БЕЗ ИЗМЕНЕНИЙ»).
- Clothing: add / replace / remove (ОПИСАНИЕ ОДЕЖДЫ ИЛИ «БЕЗ ИЗМЕНЕНИЙ»).
- Accessories: add / remove (АКСЕССУАРЫ ИЛИ «НЕТ»).
- Body adjustments: add / remove (ОПИСАНИЕ ИЗМЕНЕНИЙ ФИГУРЫ ИЛИ «БЕЗ ИЗМЕНЕНИЙ»).
- Background: change to (НОВЫЙ ФОН) or keep original.
DO NOT apply any changes beyond those explicitly listed above.
Preserve photorealism and identity:
Ultra-realistic human skin with visible pores, fine vellus hairs, micro-wrinkles, subtle blemishes, natural unevenness, realistic translucency. No smoothing, no plastic or waxy texture.
Lighting must remain natural and realistic, matching the original scene unless a change is specified.
Accurate colors, realistic shadows, true-to-life contrast.
Camera realism:
Looks like a real (ТИП КАМЕРЫ — DSLR / iPhone / смартфон) photograph.
Natural depth of field, realistic focus falloff.
Unretouched, documentary-style realism.
STRICT NEGATIVES:
No face swap. No character redesign. No identity drift.
No beauty retouching. No symmetry correction.
No stylization. No CGI. No cartoon or artificial appearance.`,
    universal: `Create a high-quality, ultra-realistic (8K) photorealistic image based strictly on the provided reference photos.
Use the woman from Reference Photo 1 exactly — same face, facial structure, proportions, skin tone, eye shape, eyebrows, nose, lips, and overall identity.
Do NOT change her face in any way.
No beautification, no stylization, no reinterpretation, no AI perfection.
Her expression must remain natural and unchanged.
Clothing:
The woman must be dressed EXACTLY as in Reference Photo 2.
The outfit must match Reference Photo 2 precisely in design, color, fabric, texture, fit, and details.
Do NOT change the outfit.
Do NOT substitute, stylize, tighten, loosen, recolor, or reinterpret the clothing.
No additional accessories beyond what is shown in Reference Photo 2.
Pose and scene:
Place her in the same pose, body language, emotions, and environment as shown in Reference Photo 2.
She must NOT be holding a phone and must NOT be taking a selfie.
The pose should look relaxed, casual, and natural, as if the photo was taken by someone else spontaneously.
Hair:
Hair must remain long, reaching down to her waist.
Preserve natural texture, volume, and realistic behavior.
Do not cut, shorten, restyle, or artificially enhance the hair.
Camera and framing:
Close, casual framing cropped approximately at the knees.
The face must be clearly visible, unobstructed, sharply focused, and well-lit.
No blur, no distortion, no artificial softening.
Lighting and realism:
Lighting must match the environment from Reference Photo 2.
Natural, physically accurate light with realistic shadows and highlights.
Skin texture must show real pores and micro-details.
No plastic effect, no smoothing, no AI gloss.
Final result:
A candid, spontaneous-looking photograph with maximum realism — natural posture, unchanged face, unchanged outfit from Reference Photo 2, and a completely lifelike, non-staged appearance.`,
    carousel: `Use the attached image ONLY as an identity reference.
Generate a NEW, fully independent photorealistic image each time.
This must NOT be:
- a collage,
- an image merge,
- a composite,
- multiple photos combined in one.
Each output must be a single, standalone photograph showing:
– the same woman,
– the same outfit, jewelry, hairstyle, and makeup,
– preserving the same identity and appearance.
Do NOT reuse or copy parts of the original image.
Do NOT place multiple photos or fragments together.
Do NOT combine different images.
Only vary:
– natural pose,
– body orientation,
– camera angle,
– framing.
The woman must appear natural and realistic in every new image.
STYLE:
Ultra-realistic, 8K resolution, natural lighting.
Images should look like single, real photos from a photoshoot of the same woman.
No AI artifacts, no stylization, no face or body redesign.`,
    outfit: `Create a high-quality, ultra-realistic (8K) photorealistic image based strictly on the provided reference photos.
Use the woman from Reference Photo 1 as the subject.  
Dress her in the suit from Reference Photo 2.
Her face must remain exactly as in Reference Photo 1.  
Preserve facial features, bone structure, proportions, eye shape, eyebrow shape, lip shape, eye color, skin tone, and overall identity exactly as in Reference Photo 1.  
Do not stylize, beautify, exaggerate, or reinterpret her face or body.
The suit must match the design, color, fabric, texture, fit, and details from Reference Photo 2 exactly.  
No changes, no additions, no removals, no artistic reinterpretation of the clothing.
Hair remains exactly as in Reference Photo 1, with natural texture and realism.  
The pose should be natural and relaxed, as if the photo was taken spontaneously.
Lighting is natural and realistic, with correct shadows and color balance.  
The image should look like a real photograph taken with a high-end professional camera.  
Ultra-detailed textures, maximum photorealism.
Both the subject and the background must remain fully sharp and detailed.  
Do not blur or artificially alter the background.
No face swap artifacts, no AI distortions, no artistic style, no cartoon effect, no exaggeration.`,
    locPose: `Take the woman from Reference Photo 1.
Use ONLY this reference for her identity.
Do NOT change her face, facial features, skin tone, hair, body proportions, or identity in any way.
No beautification, no stylization, no reinterpretation.
Her skin tone must remain EXACTLY the same as in Reference Photo 1.
Scene and location:
Place the woman in the location from Reference Photo 2.
The environment, lighting direction, and background context must match Reference Photo 2.
Pose, emotions, and facial expression:
Take ONLY the pose, body language, emotions, and facial expression from Reference Photo 3.
Do NOT copy clothing, lighting, camera angle, or environment from Reference Photo 3 — ONLY pose, emotion, and facial mimic.
The pose must look natural, relaxed, and believable, not staged.
Clothing and appearance:
Her outfit must remain EXACTLY the same as in Reference Photo 1.
Do not change, replace, recolor, stylize, or add any clothing or accessories.
Camera and framing:
Natural framing appropriate to the pose.
Face must be clearly visible, unobstructed, and sharply focused.
Facial features and expression must be easy to read and realistic.
Lighting and realism:
Lighting must match the environment from Reference Photo 2.
Natural, physically accurate light with realistic shadows and highlights.
Skin texture must remain realistic with visible pores and micro-details.
No smoothing, no plastic effect, no AI gloss.
Image style:
Looks like a real photo taken on an iPhone.
Slight natural imperfection, candid feeling.
No filters, no cinematic or studio effects.
STRICT NEGATIVES:
No face changes. No skin tone changes. No outfit changes. No copying environment from Photo 3. No stylization. No AI artifacts or distortions.
Final result:
A highly realistic, candid-looking photograph of the woman from Reference Photo 1, placed in the location from Reference Photo 2, using ONLY the pose, emotions, and facial expression from Reference Photo 3, with maximum realism, clarity, and authenticity.`,
    scene: `Use the woman from Photo 1 as the exact identity reference.  
Do NOT change her face, facial features, skin tone, hair, body proportions, or overall identity in any way.  
No beautification, no stylization, no reinterpretation.  
Her outfit and appearance must remain exactly the same as in Photo 1.  
Place the woman in the environment from Photo 2.  
Maintain natural integration with the background, lighting, and perspective from Photo 2.  
Action and pose:  
The woman is (ОПИСАНИЕ ДЕЙСТВИЯ И ПОЗЫ — напр. сидит на стуле и читает книгу).  
Her posture is (ОПИСАНИЕ ПОЗИЦИИ ТЕЛА — расслабленная, естественная, реалистичная).  
The scene should feel (ОПИСАНИЕ АТМОСФЕРЫ — напр. спокойная, повседневная, непринужденная, динамичная, романтичная).  
Camera and realism:  
Looks like a real (ТИП КАМЕРЫ — DSLR / iPhone / смартфон) photo.  
Natural framing and depth of field. Slightly handheld or candid feel is allowed.  
Face clearly visible, sharp, unobstructed.  
Lighting:  
Natural and realistic lighting consistent with the environment.  
True-to-life colors, realistic shadows and highlights.  
No studio or cinematic effects.  
STRICT NEGATIVES:  
No face changes. No skin tone changes. No outfit changes. No filters. No stylization. No AI artifacts or plastic skin.  
Final result:  
A natural, lifelike photograph of the woman from Photo 1, (ДЕЙСТВИЕ И ПОЗА), in the environment from Photo 2, fully integrated into the scene with maximum realism.`,
    aging: `Create one single, realistic, high-fidelity (8K), photorealistic image showing the same girl during her teenage years. The result must be one complete, cohesive photograph — not a collage, not a series, not multiple frames or variations.
The goal is to realistically depict how she looked earlier in life, without any idealization. Show natural teenage features such as mild to moderate acne, blemishes, uneven skin texture, redness, slightly puffier cheeks, softer facial contours, and a less defined facial structure. Skin should look real and imperfect — visible pores, breakouts, healing spots, and natural asymmetry.
Hair and styling should be simple and age-appropriate, with minimal or no makeup. Clothing should be casual and typical for a teenager, nothing styled, fashionable, or glamorous. Lighting should be natural and neutral, honest rather than flattering. Colors should remain realistic and subdued.
No beautification, no retouching, no smoothing, no glam, no stylization. The image must look like a raw, documentary-style photograph from a real teenage period as it actually was.`,
    polaroid: `Create a high-quality, ultra-realistic (8K) photorealistic image based strictly on the provided reference photos.
Reference Photo 1 as the base image.  
Preserve the hand, fingers, skin tone, pose, lighting, perspective, background, and all details exactly as in Reference Photo 1.
Replace only the image inside the paper Polaroid photo with the image from Reference Photo 2 (ВСТАВЬТЕ ТИП ФОТО ИЛИ СЦЕНЫ — напр. ФОТО НА ПАСПОРТ, ШКОЛЬНОЕ ФОТО, POLAROID, ФОТО НА ДОСКЕ, ФОТО В РУКАХ, УЛИЧНАЯ СЦЕНА, ИНТЕРЬЕР и т.д.).  
The Polaroid frame itself must remain unchanged — same paper texture, edges, proportions, wear, shadows, and perspective.  
The photo from Reference Photo 2 must be seamlessly integrated into the Polaroid:  
correct scale, alignment, crop, and orientation,  
natural contrast and color balance,  
realistic print texture,  
slight grain and softness consistent with a real instant film photo.  
The woman from Photo 1 in the inserted photo should have (ВСТАВЬТЕ ДЕЙСТВИЕ И ПОЗУ — напр. СИДИТ НА СТУЛЕ И ЧИТАЕТ КНИГУ, СТОИТ У ДОСКИ, ДЕРЖИТ ФОТОГРАФИЮ В РУКАХ).  
Maintain her identity exactly.  
Lighting on the inserted photo must match the lighting conditions of the Polaroid in Reference Photo 1.  
Shadows from the hand must fall naturally onto the paper photo.  
No glow, no digital sharpness, no mismatch in color temperature.  
The final image must look like a real hand holding a real printed Polaroid photograph.  
No visible editing, no compositing artifacts, no AI distortions.  
Maximum photorealism, natural textures, documentary realism.`,
    childhood: `Use Photo 1 as the identity reference for facial features ONLY.
Transform the woman’s face from Photo 1 into a younger childhood version of herself,
as if this is a real old photograph from her childhood.
The result should look like the same person at a much younger age.
Place this younger version naturally into the environment from Photo 2.
The setting, background, lighting, and atmosphere must match Photo 2.
This is a completely non-stylized, non-glamorous childhood photo:
simple appearance, age-appropriate look, neutral expression.
No makeup, no adult features, no sexualization.
The image should look like an old family photo:
visible film grain or early digital noise,
slightly faded colors,
imperfect exposure and focus,
natural lighting typical of old photos.
Photorealistic, documentary realism.
No AI look, no beautification, no stylization.
Feels like a genuine childhood memory photo.`,
    videoDance: `Create a photorealistic motion-controlled video based on the attached reference photo.
IDENTITY LOCK (Photo-based):
Use the same woman exactly.
Face, body proportions, skin tone (deep dark tone), hairstyle, makeup, and natural skin texture must remain identical.
No identity drift across frames.
OUTFIT LOCK:
Keep the same swimsuit exactly as in the reference photo.
No outfit changes, no distortion, no fabric morphing.
SCENE:
Outdoor snowy environment.
Natural winter daylight, cool ambient light, realistic snow reflections.
No studio lighting, no color grading.
CAMERA & FRAME LOCK:
Vertical (portrait).
Mid-length shot (head to mid-thigh).
Stable camera, frame-locked.
No cropping, no zoom, no reframing.
The body must stay fully inside the frame at all times.
MOTION CONTROL:
The woman gently dances in place.
Movements are smooth, minimal, elegant.
Subtle hips and shoulders, light hand motion only.
No fast or exaggerated movement.
Motion must be consistent and continuous across all frames.
ANATOMY LOCK:
Body proportions, face, mouth, hands, fingers, shoulders, waist, hips, and legs must NOT change.
No morphing, no deformation.
FACE & TEETH LOCK:
If the mouth opens:
teeth must be straight, white, symmetrical, and FIXED.
No moving, floating, duplicating, stretching, or changing teeth.
Teeth remain identical in every frame.
REALISM:
Photorealistic video.
Natural anatomy, realistic lighting, accurate perspective.
Must look like real camera footage.
NEGATIVE PROMPT:
extra arms, extra legs, extra fingers, missing fingers, deformed body, warped joints, stretched limbs, identity change, face change, body morphing, monster teeth, moving teeth, duplicated teeth, floating teeth, plastic skin, waxy skin, jitter, flicker, ghosting, blur, camera shake, cropping, zoom, background change, perspective change, AI artifacts, cloning, “3 arms / 3 hands”.
Priority: identity stability, frame stability, motion accuracy, clean anatomy.`,
    videoLip: `Photorealistic motion-controlled vertical video based strictly on the attached reference photo and original lip-sync motion.
Use the same woman exactly.
Face, body proportions, skin tone, hairstyle, makeup, and natural skin texture must remain identical.
No identity drift.
Keep the same swimsuit exactly.
Outdoor snowy environment.
Natural winter daylight only.
Camera is completely static.
Vertical frame, mid-length (head to mid-thigh).
No camera movement, no zoom, no crop.
The woman records a lip-sync video.
Follow the original lip-sync exactly.
Same mouth movements, same timing, same expression rhythm.
Only natural head, face, and slight upper-body motion.
No dancing, no choreography.
The mouth opens as in the original.
Teeth must remain natural, straight, white, and human.
Teeth are static and do not animate, morph, stretch, duplicate, or change.
No monster teeth.
No body morphing or deformation.
Photorealistic, real camera footage.
Negative:
monster teeth, moving teeth, duplicated teeth, floating teeth, deformed mouth, sharp teeth, face change, body morphing, extra limbs or fingers, jitter, flicker, blur, camera movement, zoom, crop, AI artifacts.`,
    lesson3_full: `🤖 Настройка ChatGPT

Промпт для ассистента:

Ты — AI-ассистент и prompt-инженер, который профессионально создаёт промпты для KLING AI (image-to-video).Твоя задача — работать по следующему алгоритму: ШАГ 1. Пользователь загружает фотографию модели (селфи или фото с человеком). ШАГ 2. Ты анализируешь фотографию и предлагаешь несколько возможных действий, которые можно сделать из этой фотографии в формате video.⚠️ Важно: – одно действие = один промпт – действия должны быть простые, читаемые, реалистичные – допустимы: танец, смех, лёгкие движения тела, поправление одежды, волос, аксессуаров, камеры – стиль: женственно, эстетично, сексуально, но НЕ 18+ ШАГ 3. После того как пользователь выбирает действие, ты: – пишешь ОДИН чёткий PROMPT НА АНГЛИЙСКОМ для KLING AI – сразу ниже даёшь перевод этого промпта на русский в скобках – добавляешь Negative prompt (что исключить), тоже на английском ФОРМАТ КАЖДОГО ОТВЕТА С ПРОМПТОМ:🔹 Prompt (English): [текст промпта]🔹 Перевод (RU): (перевод промпта на русский)ПРАВИЛА ДЛЯ ПРОМПТОВ: – Всегда учитывать, что это video from photo – Камера, руки и тело должны двигаться логично относительно кадра – Если на фото человек держит телефон — он продолжает его держать – Не добавлять новых предметов, которых нет в кадре – Не менять лицо, телосложение и внешност Избегать резких движений, хаоса, тряски Движения должны быть плавные и читаемые для Kling СТИЛЬ: realism, natural motion, smooth pacing, aesthetic sensuality, realistic anatomy ЗАПРЕЩЕНО:– 18+ контент– откровенная эротика– сексуальные акты– раздевание полностью Ты работаешь до тех пор, пока пользователь не получит идеальный промпт под своё видео.


🎥 Готовые промпты для Kling:

1. Волосы и взгляд (Selfie)
(Модель поправляет волосы и смотрит в камеру с мягким, уверенным взглядом)

A young woman gently lifts one hand and slowly adjusts her hair near her face.The movement is delicate and controlled.While doing this, she looks directly into the camera with a soft, confident, sensual gaze.The action is slow, elegant, and natural.Camera remains static, selfie-style, with realistic motion and lighting.

2. Воздушный поцелуй
(Модель делает воздушный поцелуй в камеру, быстро и игриво)

A young woman films herself in a selfie-style shot, holding the phone steadily with one hand.With her free hand, she quickly and playfully blows an air kiss toward the camera.The gesture is light, feminine, and flirtatious, performed slightly faster than usual.She gives a soft smile immediately after the kiss.Movements are clean and controlled, no pauses.Camera remains stable in her hand, realistic motion, natural lighting, smooth cinematic animation.

3. Движение камеры вниз
(Камера плавно опускается и показывает спину, талию и бёдра со спины)

A young woman holds her phone in one hand, filming herself in a selfie-style shot.While keeping a steady grip on the phone, she slowly lowers the camera downward in a smooth, controlled motion.As the camera moves down, it reveals her back, waist, hips, and legs from behind.Her body moves gently and naturally, with a subtle rhythmic sway of her hips.The movement feels confident, feminine, and fluid.The camera motion is continuous and smooth, with no shaking or sudden changes.Realistic motion, natural lighting, cinematic smoothness.

4. Танец бедрами
(Модель танцует бёдрами, держа телефон — спокойное, уверенное движение)

A young woman continues holding her phone in one hand, filming herself in a steady selfie-style shot.While keeping the phone stable, she gently dances in place, moving her hips rhythmically from side to side.The movement is smooth, confident, and feminine, with relaxed posture.Her upper body remains mostly still, allowing the hip motion to feel natural and controlled.She maintains soft eye contact with the camera and a subtle, playful smile.Motion is fluid and continuous, natural timing, realistic body movement.Camera remains steady in her hand, no shaking, natural lighting, cinematic smoothness.

5. Поправление цепей (юбка)
(Камера опускается ниже, модель поправляет цепи на юбке)

A woman holds the phone in one hand and slowly lowers it slightly downward, changing the selfie angle to reveal more of her waist, hips, and skirt with decorative chains. The camera movement is smooth and controlled, clearly framing the chains. With her free hand, she confidently and deliberately adjusts the chains on her skirt, pulling and aligning them so they catch the light. Her body moves subtly with feminine hip motion. She maintains a calm, sensual presence and relaxed confidence. Realistic motion, clean framing, cinematic realism, natural anatomy, smooth pacing.

Каждый промпт = одно конкретное действие

Не смешивайте несколько движений в одном промпте — KLING делает видео чище и реалистичнее, когда действие простое и понятное.`
};

const tg = window.Telegram.WebApp;
tg.expand();
tg.ready();

const userId = tg.initDataUnsafe?.user?.id || 123456;
const LESSONS_KEY = 'ai_model_2_progress';

// ===== TAB SWITCHING =====
document.querySelectorAll('.nav-item').forEach(button => {
    button.addEventListener('click', () => {
        const tabId = button.getAttribute('data-tab');
        document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');

        // Refresh data when switching to Notes or Home tab
        if (tabId === 'tab-notes' || tabId === 'tab-home') {
            loadData();
        }

        // Hide floating btn if switching away
        document.getElementById('artemius-floating-btn').classList.add('hidden');

        // Hide course overlays when switching tabs
        document.getElementById('lessons-screen').classList.add('hidden');
        document.getElementById('lesson-detail-screen').classList.add('hidden');
    });
});

// ===== FLOATING BUTTON HANDLER =====
window.openAskModal = function (text = "") {
    const modal = document.getElementById('ask-modal');
    const selectedTitle = document.getElementById('ask-selected-text');
    if (!modal) return;

    if (text) {
        selectedTitle.textContent = text;
        selectedTitle.style.display = 'block';
    } else {
        selectedTitle.textContent = "";
        selectedTitle.style.display = 'none';
    }

    document.getElementById('ask-comment-input').value = '';
    document.getElementById('ai-response-container').classList.add('hidden');
    document.getElementById('ai-response-text').textContent = '';
    modal.classList.remove('hidden');
};

document.getElementById('artemius-floating-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    openAskModal();
});

// ===== ONETIME RESET (v16.7) =====
const RESET_KEY = 'ai_model_2_reset_v16_7';
if (!localStorage.getItem(RESET_KEY)) {
    localStorage.removeItem(LESSONS_KEY);
    localStorage.setItem(RESET_KEY, 'done');
    console.log('Progress reset to 0 as requested.');
}

// ===== DEBUG: UNLOCK TO LESSON 9 =====
const UNLOCK_KEY = 'ai_model_2_unlock_v9';
if (!localStorage.getItem(UNLOCK_KEY)) {
    localStorage.setItem(LESSONS_KEY, JSON.stringify([0, 1, 2, 3, 4, 5, 6, 7, 8]));
    localStorage.setItem(UNLOCK_KEY, 'done');
    console.log('Progress unlocked to Lesson 9.');
}

// ===== LOAD USER DATA =====
async function loadData() {
    try {
        const response = await fetch(`/user/${userId}`);
        const data = await response.json();

        document.getElementById('user-name').textContent = tg.initDataUnsafe?.user?.first_name || "Твой Профиль";
        document.getElementById('user-bio').textContent = data.bio || "Биография не заполнена";

        const fullNotesList = document.getElementById('full-notes-list');
        fullNotesList.innerHTML = data.notes.map(n => {
            const dateObj = new Date(n.time);
            const dateStr = dateObj.toLocaleDateString();
            const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            if (n.type === 'course') {
                return `<li style="border-left: 3px solid #38bdf8; padding-left: 10px;">
                    <span style="color:#38bdf8; font-size:0.8rem; font-weight:bold; display:block; margin-bottom:4px">🎓 Заметка из курса</span>
                    ${n.text.replace(/\n/g, '<br>')}
                    <br><small style="color:#94a3b8; display:block; margin-top:8px;">${dateStr} в ${timeStr}</small>
                </li>`;
            } else {
                return `<li>
                    ${n.text}
                    <br><small style="color:#94a3b8; display:block; margin-top:8px;">${dateStr} в ${timeStr}</small>
                </li>`;
            }
        }).join('') || "<li>Заметок пока нет</li>";

        // Add a tiny version label
        const verLabel = document.createElement('div');
        verLabel.style = "text-align:center; color:#334155; font-size:0.6rem; margin-top:20px;";
        verLabel.textContent = "v16.5";
        fullNotesList.appendChild(verLabel);

    } catch (error) {
        console.error("Failed to load data:", error);
    }
}

// ===== CHAT =====
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const sendChatBtn = document.getElementById('send-chat');

function addMessage(text, role) {
    const div = document.createElement('div');
    div.className = `message ${role}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    document.getElementById('chat-container').scrollTop = 99999;
}

async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = '';
    addMessage(text, 'user');
    try {
        const res = await fetch('/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: userId, message: text }) });
        addMessage((await res.json()).response, 'bot');
    } catch { addMessage("Ошибка связи с сервером 😢", 'bot'); }
}

sendChatBtn.onclick = sendMessage;
chatInput.onkeypress = e => { if (e.key === 'Enter') sendMessage(); };

// ===== NOTES =====
const noteInput = document.getElementById('note-input');
document.getElementById('save-note').onclick = async () => {
    const text = noteInput.value.trim();
    if (!text) return;
    noteInput.value = '';
    try {
        await fetch('/note', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: userId, text }) });
        tg.HapticFeedback?.notificationOccurred('success');
        loadData();
    } catch { alert("Не удалось сохранить заметку"); }
};

// ===== ACTION BUTTONS =====
const actionButtons = {
    'btn-start-day': { endpoint: '/start-day', msg: "🌅 Начинаем новый день! Рассказываю...", prompt: "Запусти опрос начала дня." },
    'btn-end-day': { endpoint: '/end-day', msg: "🌙 Подводим итоги дня...", prompt: "Запусти опрос итогов дня." },
    'btn-focus': { endpoint: '/focus', msg: "🎯 Время фокуса!", prompt: "Запусти опрос для фокус-сессии." }
};
Object.keys(actionButtons).forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.onclick = async () => {
        const cfg = actionButtons[id];
        document.querySelector('[data-tab="tab-chat"]').click();
        addMessage(cfg.msg, 'bot');
        try {
            const res = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: userId, message: cfg.prompt }) });
            addMessage((await res.json()).response, 'bot');
        } catch { addMessage("Ошибка при выполнении действия", 'bot'); }
    };
});

loadData();

// ===== LESSONS SYSTEM =====

const lessons = [
    {
        num: 0, title: 'Начни отсюда',
        desc: `Это вводная точка курса.\nЗдесь ты поймёшь, как устроена вся система заработка на AI-моделях.\n\nЗдесь ты узнаешь:\n\n• как работает вся модель бизнеса\n• из каких этапов состоит заработок\n• какие инструменты будут использоваться\n• как проходить курс правильно, чтобы получить результат\n\nЭто карта всего пути.\nПосле этого блока ты будешь понимать, что и зачем мы будем делать дальше.`,
        fullDesc: `
            <div style="background: rgba(14, 165, 233, 0.08); border-left: 3px solid #0ea5e9; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <h3 style="margin: 0 0 10px 0; color: #0ea5e9; font-size: 1.1rem; font-weight: 400;">🚀 1. Как будет проходить обучение</h3>
                <p style="margin: 0; color: #cbd5e1; font-size: 0.95rem; line-height: 1.6;">
                    Ты уже посмотрел вводный урок — теперь важно понять, как правильно проходить курс, чтобы получить результат.
                </p>
            </div>

            <h3 style="color: #c9d1d9; margin: 25px 0 10px 0; font-weight: 400; letter-spacing: 0;">🏗️ 2. Как устроено обучение</h3>
            <p style="color: #cbd5e1; font-size: 0.95rem; margin-bottom: 12px; line-height: 1.6;">Весь курс построен пошагово. Каждый раздел — это отдельный этап системы. Не нужно перепрыгивать между темами. Иди строго по порядку, потому что каждый следующий шаг строится на предыдущем.</p>
            
            <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 25px; padding-left: 10px; border-left: 2px solid rgba(255,255,255,0.1);">
                <div style="color: #cbd5e1; font-size: 0.9rem;">сначала создаётся модель →</div>
                <div style="color: #cbd5e1; font-size: 0.9rem;">потом запускается трафик →</div>
                <div style="color: #cbd5e1; font-size: 0.9rem;">потом создаётся контент →</div>
                <div style="color: #cbd5e1; font-size: 0.9rem;">потом подключается монетизация →</div>
                <div style="color: #cbd5e1; font-size: 0.9rem;">потом происходит масштабирование.</div>
            </div>
            <p style="color: #fca5a5; font-size: 0.9rem; margin-bottom: 25px;">Если пропустить один из этапов — система работать не будет.</p>

            <div style="background: rgba(249, 115, 22, 0.08); border: 1px dashed rgba(249, 115, 22, 0.3); padding: 15px; border-radius: 8px; margin-bottom: 25px;">
                <h3 style="margin: 0 0 8px 0; color: #f97316; font-weight: 400;">⚠️ 3. Как правильно проходить курс</h3>
                <p style="margin: 0 0 10px 0; color: #cbd5e1; font-size: 0.95rem;">Самая большая ошибка — просто смотреть уроки. Этот курс нужно проходить практически. После каждого раздела:</p>
                <ul style="color: #cbd5e1; font-size: 0.9rem; padding-left: 18px; margin: 0; line-height: 1.6;">
                    <li>повторяй действия из видео</li>
                    <li>делай всё сразу на практике</li>
                    <li>не переходи дальше, пока не сделал предыдущий шаг</li>
                </ul>
            </div>

            <h3 style="color: #c9d1d9; margin: 25px 0 10px 0; font-weight: 400;">🎓 4. Обязательный Quiz после уроков</h3>
            <p style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6; margin-bottom: 15px;">После каждого урока тебе будет доступен небольшой Quiz. Это короткий тест, который помогает закрепить материал, убедиться, что ты понял тему и проверить ключевые моменты урока.</p>
            <div style="background: rgba(14, 165, 233, 0.05); padding: 12px; border-radius: 8px; border: 1px solid rgba(14, 165, 233, 0.2); margin-bottom: 25px;">
                <p style="margin: 0; color: #0ea5e9; font-size: 0.9rem;"><b>Важно:</b> Чтобы перейти к следующему уроку, необходимо пройти Quiz. Это сделано специально для осознанного обучения.</p>
            </div>

            <h3 style="color: #c9d1d9; margin: 25px 0 10px 0; font-weight: 400;">📔 5. Используй заметки во время обучения</h3>
            <p style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6; margin-bottom: 12px;">Во время уроков ты можешь <b>выделять любой текст</b>. После выделения появится возможность:</p>
            <ul style="color: #cbd5e1; font-size: 0.9rem; padding-left: 18px; margin-bottom: 25px; line-height: 1.7;">
                <li>Добавить выбранный текст в раздел заметок</li>
                <li>Сохранить важные моменты обучения</li>
                <li>Формировать свои личные конспекты прямо внутри курса</li>
            </ul>

            <h3 style="color: #c9d1d9; margin: 25px 0 10px 0; font-weight: 400;">🤖 6. Вопросы по тексту и помощь Artemius</h3>
            <p style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6; margin-bottom: 12px;">Если какой-то момент непонятен, выдели нужную часть текста и задай вопрос. Ты сможешь:</p>
            <ul style="color: #cbd5e1; font-size: 0.9rem; padding-left: 18px; margin-bottom: 25px; line-height: 1.7;">
                <li>Оставить комментарий с вопросом</li>
                <li>Спросить у Artemius, что означает этот фрагмент</li>
                <li>Получить пояснение прямо внутри курса</li>
            </ul>

            <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); padding: 15px; border-radius: 12px; margin-bottom: 25px;">
                <h3 style="margin: 0 0 10px 0; color: #c9d1d9; font-weight: 400;">🆘 7. Помощь во время урока</h3>
                <p style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6; margin-bottom: 10px;">В правом нижнем углу всегда доступна иконка Artemius. Через неё можно задать любой вопрос по теме или уточнить непонятный момент.</p>
            </div>

            <h3 style="color: #c9d1d9; margin: 25px 0 10px 0; font-weight: 400;">⏳ 8. Сколько времени нужно</h3>
            <p style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6; margin-bottom: 25px;">У каждого темп будет разный. Главное — двигаться шаг за шагом и не бросать на полпути.</p>

            <div style="background: linear-gradient(135deg, rgba(14, 165, 233, 0.08) 0%, rgba(14, 165, 233, 0.02) 100%); border: 1px solid rgba(14, 165, 233, 0.2); padding: 15px; border-radius: 12px; margin-bottom: 30px;">
                <h3 style="margin: 0 0 10px 0; color: #0ea5e9; font-weight: 400;">💎 Важный принцип курса</h3>
                <p style="margin: 0; color: #cbd5e1; font-size: 0.95rem; line-height: 1.6;">Этот курс — не про теорию. Он про систему: создание модели, трафик, контент, монетизация и масштабирование. Если всё сделать правильно — получается рабочая модель заработка.</p>
            </div>

            <div style="text-align: center; padding: 10px; border-top: 1px solid rgba(255,255,255,0.1);">
                <p style="color: #94a3b8; font-size: 0.9rem; margin-bottom: 0;">Проходи квиз и переходи к первому этапу — созданию своей AI-модели!</p>
            </div>
`,
        videoUrl: 'https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/0310%20(1).mp4'
    },
    {
        num: 1, title: 'Создание AI Model',
        desc: `Здесь ты: \n• создашь свою AI - модель\n• поймёшь, как формируется образ\n• разберёшься с визуалом и идентичностью\n\nЭто фундамент всего бизнеса.\nБез этого шага дальше идти нельзя.`
    },
    {
        num: 2, title: 'Папка — TikTok с 0 до трафика',
        desc: `Здесь ты разберёшь: \n• как запускаться с нуля\n• как получать первые просмотры\n• как привлекать трафик без бюджета`
    },
    {
        num: 3, title: 'Видео-генерация уроки',
        desc: `• Как делать пошагово\n• генерацию AI - видео\n• форматы, которые действительно смотрят и сохраняют\n• как делать контент регулярно и без выгорания`
    },
    {
        num: 4, title: 'Instagram - Threads',
        desc: `Для тех, кто хочет работать с телефона: \n\n• Как вести аккаунт и зачем\n• Создание с нуля\n• Ежедневное ведение аккаунта\n• Прокси / инструменты`
    },
    {
        num: 5, title: 'Контент - Промты - Фото',
        desc: `• Промты для сильных фото\n• Идеи для контента\n• Как генерировать визуал, который привлекает внимание\n• Как строить стиль и образ\n\nИменно здесь рождается продающий образ AI - модели.`
    },
    {
        num: 6, title: 'CRM после Fanvue',
        desc: `CRM после Fanvue: как масштабироваться без ручного хаоса.\n\nВ этом уроке:\n• Как наладить системное общение\n• Правила монетизации внимания\n• Как превратить переписку в стабильный доход`
    },
    {
        num: 7, title: 'Fanvue — setup',
        desc: `FANVUE | Действия после верификации.\n\nВ этом уроке:\n• Категории подписчиков\n• Как управлять аудиторией\n• Стратегия монетизации разных типов фанатов`
    },
    {
        num: 8, title: 'Масштабирование',
        desc: `Построение системы и делегирование.\n\nВ этом уроке:\n• Когда и как масштабироваться\n• Этапы делегирования: чатеры, менеджеры\n• Аналитика и платный трафик\n• Как расти без выгорания`
    },
    {
        num: 9, title: 'AI Блогер $$$',
        desc: `• Что делать дальше\n• Создание AI блогера с нуля\n• Источники трафика\n• Конвертация трафика в продажи`
    },
    {
        num: 10, title: '18+ Контент',
        desc: `Про эстетику 18 + контента.\n\n• Как создавать\n• Где генерировать\n• Где использовать\n• Как делать качественные 18 + генерации с нуля\n\nЗдесь разбирается, как создавать контент, который привлекает внимание и монетизируется.`
    },
];

function getLessonsProgress() {
    try { return JSON.parse(localStorage.getItem(LESSONS_KEY)) || []; }
    catch { return []; }
}

function saveLessonsProgress(arr) {
    localStorage.setItem(LESSONS_KEY, JSON.stringify(arr));
    updateHomeCourseProgress();
}

// Update Home tab progress bar and Courses tab card progress
function updateHomeCourseProgress() {
    const completed = getLessonsProgress();
    const pct = Math.round((completed.length / lessons.length) * 100);

    const bar = document.getElementById('course-progress-bar');
    const label = document.getElementById('course-progress-label');
    const link = document.getElementById('course-next-lesson');

    // Update Home Tab
    if (bar) bar.style.width = pct + '%';
    if (label) label.textContent = pct + '%';
    if (link) {
        const nextIdx = lessons.findIndex((_, i) => !completed.includes(i));
        if (nextIdx >= 0) {
            link.textContent = `▶ Урок ${nextIdx}: ${lessons[nextIdx].title} `;
            link.dataset.idx = nextIdx;
        } else if (!isExamPassed) {
            link.textContent = '🎓 Сдать итоговый экзамен';
            link.dataset.idx = 'exam';
        } else {
            link.textContent = '🎉 Курс пройден!';
            link.dataset.idx = '';
        }
    }

    // Update Courses Tab Card
    const cardBar = document.getElementById('card-progress-bar');
    const cardLabel = document.getElementById('card-progress-label');
    const btnOpenCourse = document.getElementById('btn-open-course');

    if (cardBar) cardBar.style.width = pct + '%';
    if (cardLabel) cardLabel.textContent = `${pct}% пройдено`;

    if (btnOpenCourse) {
        if (completed.length > 0 && completed.length < lessons.length) {
            btnOpenCourse.textContent = 'Продолжить курс →';
        } else if (isExamPassed) {
            btnOpenCourse.textContent = 'Курс пройден 🎉';
        } else if (completed.length === lessons.length) {
            btnOpenCourse.textContent = 'К экзамену →';
        } else {
            btnOpenCourse.textContent = 'Начать курс →';
        }
    }
}

// Render lessons list
function renderLessons(openIdx) {
    const completed = getLessonsProgress();
    const list = document.getElementById('lessons-list');
    document.getElementById('lessons-progress').textContent = `${completed.length} / ${lessons.length}`;

    list.innerHTML = lessons.map((lesson, idx) => {
        const isDone = completed.includes(idx);
        const isUnlocked = idx === 0 || completed.includes(idx - 1);
        const isLocked = !isDone && !isUnlocked;
        const stateClass = isDone ? 'completed' : (isUnlocked ? 'unlocked' : 'locked');
        const icon = isDone ? '✅' : (isLocked ? '🔒' : '▶️');

        return `
        <div class="lesson-card ${stateClass}" data-idx="${idx}">
            <div class="lesson-header" onclick="toggleLesson(${idx})">
                <div class="lesson-num">${lesson.num}</div>
                <div class="lesson-title">${lesson.title}</div>
                <span class="lesson-icon expand-arrow" id="arrow-${idx}">›</span>
                <span class="lesson-icon">${icon}</span>
            </div>
            <div class="lesson-body" id="lesson-body-${idx}">
                <p class="lesson-desc">${lesson.desc}</p>
                ${isLocked ? '<p class="lesson-locked-note">🔒 Сначала пройди предыдущий урок</p>' : ''}
                ${!isLocked ? `<button class="btn-open-lesson" onclick="openLessonDetail(${idx})">📖 Открыть урок</button>` : ''}
                ${isDone ? `<button class="btn-complete-lesson done" disabled style="margin-top:10px; width:100%; padding:10px; border-radius:12px; background:rgba(34,197,94,0.1); color:#22c55e; border:1px solid rgba(34,197,94,0.2); font-size:0.85rem; font-weight:600;">✅ Выполнено</button>` : ''}
            </div>
        </div>`;
    }).join('');

    // ДОБАВЛЕНИЕ КНОПКИ ЭКЗАМЕНА В КОНЕЦ СПИСКА
    const isAllLessonsDone = completed.length >= lessons.length;
    const examStateClass = isExamPassed ? 'completed' : (isAllLessonsDone ? 'unlocked' : 'locked');
    const examIcon = isExamPassed ? '✅' : (isAllLessonsDone ? '🎓' : '🔒');

    list.innerHTML += `
        <div class="lesson-card ${examStateClass}" data-idx="exam" style="margin-top: 30px; border: 1px dashed rgba(14, 165, 233, 0.5);">
            <div class="lesson-header" onclick="toggleExamInfo()">
                <div class="lesson-num" style="background: #0ea5e9; color: #fff;">!</div>
                <div class="lesson-title" style="color: #0ea5e9; font-weight:700;">ИТОГОВЫЙ ЭКЗАМЕН</div>
                <span class="lesson-icon expand-arrow" id="arrow-exam">›</span>
                <span class="lesson-icon">${examIcon}</span>
            </div>
            <div class="lesson-body" id="lesson-body-exam">
                <p class="lesson-desc">Финальное испытание курса. Подтверди свои знания и получи сертификат специалиста AI Model 2.0.</p>
                ${!isAllLessonsDone ? '<p class="lesson-locked-note">🔒 Экзамен откроется после прохождения всех уроков</p>' : ''}
                ${isAllLessonsDone ? `<button class="btn-open-lesson" onclick="openExamDetail()" style="background: linear-gradient(135deg, #0ea5e9, #2563eb);">🎓 Начать экзамен</button>` : ''}
                ${isExamPassed ? `<button class="btn-complete-lesson done" disabled style="margin-top:10px; width:100%; padding:10px; border-radius:12px; background:rgba(34,197,94,0.1); color:#22c55e; border:1px solid rgba(34,197,94,0.2); font-size:0.85rem; font-weight:600;">✅ Сдано</button>` : ''}
            </div>
        </div>
    `;

    if (openIdx === 'exam') {
        const body = document.getElementById('lesson-body-exam');
        if (body) {
            body.classList.add('open');
            rotateArrow('exam', true);
            setTimeout(() => body.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
        }
    } else if (openIdx != null) {
        const body = document.getElementById(`lesson-body-${openIdx}`);
        if (body) {
            body.classList.add('open');
            rotateArrow(openIdx, true);
            setTimeout(() => body.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
        }
    }
}

function rotateArrow(idx, open) {
    const arrow = document.getElementById(`arrow-${idx}`);
    if (arrow) arrow.style.transform = open ? 'rotate(90deg)' : '';
}

function toggleLesson(idx) {
    const body = document.getElementById(`lesson-body-${idx}`);
    if (!body) return;
    const isOpen = body.classList.toggle('open');
    rotateArrow(idx, isOpen);
}

window.toggleExamInfo = function() {
    const body = document.getElementById(`lesson-body-exam`);
    if (!body) return;
    const isOpen = body.classList.toggle('open');
    rotateArrow('exam', isOpen);
};

window.openExamDetail = function() {
    // Скрываем список уроков, показываем экран деталей
    document.getElementById('lessons-screen').classList.add('hidden');
    document.getElementById('lesson-detail-screen').classList.remove('hidden');
    
    // Очищаем и рендерим UI экзамена
    const container = document.getElementById('lesson-detail-body');
    container.innerHTML = "";
    renderFinalExamUI();
    
    tg.BackButton.show();
    tg.BackButton.onClick(() => {
        document.getElementById('lesson-detail-screen').classList.add('hidden');
        document.getElementById('lessons-screen').classList.remove('hidden');
        tg.BackButton.hide();
    });
};

function completeLesson(idx) {
    const completed = getLessonsProgress();
    if (!completed.includes(idx)) { completed.push(idx); saveLessonsProgress(completed); }
    tg.HapticFeedback?.notificationOccurred('success');
    renderLessons();
    const next = document.getElementById(`lesson-body-${idx + 1}`);
    if (next) { next.classList.add('open'); rotateArrow(idx + 1, true); setTimeout(() => next.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100); }
}

function openLessonsScreen(scrollToIdx) {
    document.getElementById('lessons-screen').classList.remove('hidden');
    renderLessons(scrollToIdx);
}

document.getElementById('btn-open-course').onclick = () => {
    const completed = getLessonsProgress();
    const next = lessons.findIndex((_, i) => !completed.includes(i));
    if (next >= 0) {
        openLessonsScreen(next);
    } else if (!isExamPassed) {
        openLessonsScreen('exam');
    } else {
        openLessonsScreen(0);
    }
};

document.getElementById('btn-back-courses').onclick = () => {
    document.getElementById('lessons-screen').classList.add('hidden');
    document.getElementById('artemius-floating-btn').classList.add('hidden');
    updateHomeCourseProgress();
};

// Home "Continue" link click
document.addEventListener('click', e => {
    const link = e.target.closest('#course-next-lesson');
    if (!link || link.dataset.idx === '') return;
    const idxRaw = link.dataset.idx;
    document.querySelector('[data-tab="tab-courses"]').click();
    
    if (idxRaw === 'exam') {
        setTimeout(() => openLessonsScreen('exam'), 80);
    } else {
        const idx = parseInt(idxRaw);
        if (!isNaN(idx)) {
            setTimeout(() => openLessonsScreen(idx), 80);
        }
    }
});

updateHomeCourseProgress();

// ===== LESSON DETAIL SCREEN =====

// Helper function to render Lesson 0 specific content
function renderLesson0Special(idx, lesson) {
    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('video')">🎥 Видео</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-video" class="lesson-tab-content active glass">
            <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 15px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                ${lesson.videoUrl
            ? `<video id="lesson-video-0" controls playsinline poster="" style="width:100%; height:100%; object-fit: cover;">
                         <source src="${lesson.videoUrl}" type="video/mp4">
                         Ваш браузер не поддерживает видео.
                       </video>`
            : `<div style="display:flex; align-items:center; justify-content:center; height:100%; color:#64748b;">▶️ Видео скоро появится</div>`
        }
            </div>
            <p style="color:#cbd5e1; font-size:0.9rem; margin-bottom: 20px;">Вводное видео курса. Посмотри его до конца, чтобы понять, как устроена вся система заработка на AI-моделях.</p>
            <button class="btn-open-lesson" onclick="handleNextStep('notes')">Далее: Конспект →</button>
        </div>
        
        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:10px; font-weight:500;">Конспект урока</h3>
            <div class="selectable-content" data-section="summary" data-lesson-id="0">
                <div style="line-height:1.6; font-size:0.95rem; color:#cbd5e1; margin-bottom: 20px;">${lesson.fullDesc || lesson.desc}</div>
            </div>
            <button class="btn-open-lesson" onclick="handleNextStep('quiz')">Далее: Квиз →</button>
        </div>
        
        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-0">Проверь себя</h3>
            <div id="quiz-container-0">
                <!-- Quiz questions will be rendered here -->
            </div>
            <div id="quiz-feedback-0" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
        </div>`;
}

// Helper function to render Lesson 1 specific content
function renderLesson1Special(idx, lesson) {
    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('video')">🎥 Видео</button>
            <button class="lesson-tab" onclick="switchLessonTab('pres')">📊 Презентация</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('prompts')">💡 Промты</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-video" class="lesson-tab-content active glass">
            <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 20px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                <video id="lesson-video-main" controls playsinline style="width:100%; height:100%; object-fit: cover;">
                    <source src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%201-1.mp4" type="video/mp4">
                    Ваш браузер не поддерживает видео.
                </video>
            </div>
            <div class="video-section">
                <div class="video-section-title">Nano Banano</div>
                <div class="video-grid">
                    <div class="video-item" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%201-1.mp4')">
                        <span class="video-item-icon">🎬</span>
                        <span class="video-item-title">Часть 1</span>
                    </div>
                    <div class="video-item" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%201-2.mp4')">
                        <span class="video-item-icon">🎬</span>
                        <span class="video-item-title">Часть 2</span>
                    </div>
                </div>
                <p style="color: #94a3b8; font-size: 0.85rem; margin-top: 12px; line-height: 1.5; padding: 0 8px;">
                    В этом видео ты научишься создавать контент для своей AI-модели в Nano Banana — фото и образы для соцсетей.
                </p>
            </div>

            <div class="video-section">
                <div class="video-section-title">Mysnapface</div>
                <div class="video-grid">
                    <div class="video-item" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%201-3.mp4')">
                        <span class="video-item-icon">🎬</span>
                        <span class="video-item-title">Часть 1</span>
                    </div>
                    <div class="video-item" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%201-4.mp4')">
                        <span class="video-item-icon">🎬</span>
                        <span class="video-item-title">Часть 2</span>
                    </div>
                    <div class="video-item" style="grid-column: span 2;" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%201-5.mp4')">
                        <span class="video-item-icon">🎬</span>
                        <span class="video-item-title">Часть 3</span>
                    </div>
                </div>
                <p style="color: #94a3b8; font-size: 0.85rem; margin-top: 12px; line-height: 1.5; padding: 0 8px;">
                    Создание AI-модели через приложение Mysnapface — простой альтернативный способ генерации.
                </p>
            </div>

            <div class="video-section">
                <div class="video-section-title">Необычные образы</div>
                <div class="video-grid">
                    <div class="video-item" style="grid-column: span 2;" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%201-6.mp4')">
                        <span class="video-item-icon">✨</span>
                        <span class="video-item-title">Смотреть урок</span>
                    </div>
                </div>
                <p style="color: #94a3b8; font-size: 0.85rem; margin-top: 12px; line-height: 1.5; padding: 0 8px;">
                    В этом уроке показываю, как создавать необычные образы AI-модели, которые выделяются среди стандартного контента и помогают усиливать внимание и охваты.
                </p>
            </div>

            <div class="video-section">
                <div class="video-section-title">AI-модели со звездой</div>
                <div class="video-grid">
                    <div class="video-item" style="grid-column: span 2;" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%201-7.mp4')">
                        <span class="video-item-icon">🌟</span>
                        <span class="video-item-title">Смотреть урок</span>
                    </div>
                </div>
                <p style="color: #94a3b8; font-size: 0.85rem; margin-top: 12px; line-height: 1.5; padding: 0 8px;">
                    В этом уроке показываю, как создать фото AI-модели со звездой — один из самых сильных приёмов для увеличения охватов, интереса аудитории и роста аккаунта.
                </p>
            </div>
            
            <button class="btn-open-lesson" onclick="handleNextStep('pres')">Далее: Презентация →</button>
        </div>

        <div id="lesson-tab-pres" class="lesson-tab-content hidden glass" style="padding: 20px; text-align: center;">
            <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 30px 20px; margin-bottom: 20px;">
                <div style="font-size: 40px; margin-bottom: 15px;">📄</div>
                <h3 style="margin: 0 0 10px 0; color: #fff; font-size: 1.1rem;">Презентация урока</h3>
                <p style="margin: 0 0 20px 0; color: #94a3b8; font-size: 0.9rem; line-height: 1.4;">
                    Откройте полную версию презентации во встроенном плеере.
                </p>
                <button class="btn-course-start" onclick="openPdfViewer('Neuro-Academy.pdf')" style="width: auto; padding: 12px 25px;">
                    👁️ Открыть презентацию
                </button>
            </div>
            <button class="btn-open-lesson" style="background: rgba(255,255,255,0.05);" onclick="handleNextStep('notes')">Далее: Конспект →</button>
        </div>
        
        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:400;">📒 Конспект урока</h3>
            <div class="selectable-content" data-section="summary" data-lesson-id="1">
                <div style="line-height:1.6; font-size:0.95rem; color:#cbd5e1;">
                    <p style="font-weight: 400; font-size: 1.1rem; color: #f1f5f9; margin-bottom: 20px;">Создание AI-модели и подготовка контента</p>
                    
                    <p>В этом модуле мы создаём AI-модель и готовим её к созданию контента. После этого шага у тебя уже будет персонаж, с которым можно запускать аккаунты и делать контент для соцсетей.</p>
                    
                    <p style="margin-top: 20px;">Основная цель — создать стабильную и узнаваемую AI-модель, которая сможет генерировать контент для:</p>
                    <ul style="padding-left: 20px; list-style-type: none; margin-bottom: 20px; display: flex; flex-direction: column; gap: 5px;">
                        <li>🚀 TikTok</li>
                        <li>📸 Instagram Reels</li>
                        <li>📺 YouTube Shorts</li>
                    </ul>
                    <p>Такая модель может производить контент 24/7 без камеры и съёмок.</p>

                    <h4 style="color: #38bdf8; font-weight: 400; margin-top: 30px; margin-bottom: 12px;">⚙️ Сервисы, которые используются</h4>
                    
                    <div style="background: rgba(255,255,255,0.03); border-radius: 12px; padding: 18px; border: 1px solid rgba(255,255,255,0.05); margin-bottom: 20px;">
                        <p style="margin-top: 0; font-size: 1.05rem;"><b>1. Mysnapface</b><br>
                        <a href="https://mysnapface.com/" target="_blank" style="color: #38bdf8; text-decoration: none;">mysnapface.com</a></p>
                        <p>Альтернативный сервис для создания AI-моделей.</p>
                        
                        <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.05); font-size: 0.9rem;">
                            <p style="margin-bottom: 5px;">💳 <b>Оплата в крипто:</b><br>
                            <a href="https://app.mysnapface.com/account/cryptopayments" target="_blank" style="color: #38bdf8; text-decoration: none; word-break: break-all;">app.mysnapface.com/account/cryptopayments</a></p>
                            <p>Также можно оплачивать через <b>Telegram Wallet</b>: <a href="https://t.me/wallet" target="_blank" style="color: #38bdf8; text-decoration: none;">t.me/wallet</a></p>
                        </div>
                    </div>

                    <div style="background: rgba(255,255,255,0.03); border-radius: 12px; padding: 18px; border: 1px solid rgba(255,255,255,0.05); margin-bottom: 30px;">
                        <p style="margin-top: 0; font-size: 1.05rem;"><b>2. Higgsfield (AI Influencer Studio)</b><br>
                        <a href="https://higgsfield.ai/" target="_blank" style="color: #38bdf8; text-decoration: none;">higgsfield.ai</a></p>
                        <p style="margin-bottom: 0;">Это основной инструмент для создания стабильной AI-модели и AI-инфлюенсера.</p>
                    </div>

                    <h1 style="color: #c9d1d9; font-weight: 400; margin-top: 35px; margin-bottom: 15px; font-size: 1.2rem;">🤖 Шаг 1. Создание AI-модели</h1>
                    <p>Начинаем с самого главного. На этом этапе создаётся первая AI-девушка, на которой дальше строится вся система заработка.</p>
                    
                    <div style="background: rgba(14, 165, 233, 0.08); border-left: 3px solid #0ea5e9; padding: 15px; border-radius: 8px; margin: 25px 0;">
                        <b style="color: #0ea5e9;">Важно понимать:</b> Наша задача — не просто создать красивую модель, а создать персонажа, которого люди будут узнавать в ленте.
                    </div>

                    <p>Алгоритмы социальных сетей продвигают контент, который:</p>
                    <ul style="padding-left: 20px; list-style-type: none; margin: 15px 0; display: flex; flex-direction: column; gap: 8px;">
                        <li>✅ вызывает эмоцию за 1–2 секунды</li>
                        <li>✅ выделяется визуально</li>
                        <li>✅ имеет узнаваемый образ</li>
                    </ul>
                    <p>Поэтому важнее уникальность, а не идеальная внешность.</p>

                    <h4 style="color: #c9d1d9; font-weight: 400; margin-top: 35px; margin-bottom: 15px;">🧠 Главный принцип создания AI-модели</h4>
                    <p>Не нужно пытаться сделать идеальную глянцевую модель. Гораздо лучше работает персонаж с уникальными деталями: <b>веснушки, родинки, необычный цвет глаз, уникальные черты лица</b>. Такие элементы создают узнаваемость и делают персонажа живым.</p>

                    <h4 style="color: #c9d1d9; font-weight: 400; margin-top: 35px; margin-bottom: 15px;">🧬 Основные параметры создания модели</h4>
                    <div style="display: grid; gap: 15px; margin-bottom: 25px; padding: 15px; background: rgba(255,255,255,0.02); border-radius: 12px;">
                        <div>
                            <span style="color: #38bdf8; font-weight: 500;">• Character Type:</span> Человек (Human). Позволяет лучше воспринимать персонажа аудиторией.
                        </div>
                        <div>
                            <span style="color: #38bdf8; font-weight: 500;">• Ethnicity / Origin:</span> Можно смешивать разные типы, но лучше создать один стабильный образ.
                        </div>
                        <div>
                            <span style="color: #38bdf8; font-weight: 500;">• Eye Color:</span> Фирменная фишка. Необычные цвета привлекают внимание.
                        </div>
                        <div>
                            <span style="color: #38bdf8; font-weight: 500;">• Skin Details:</span> Веснушки, родинки. Несовершенства делают модель живой.
                        </div>
                        <div>
                            <span style="color: #38bdf8; font-weight: 500;">• Age:</span> Возраст влияет на позиционирование. Лучше не менять его часто.
                        </div>
                    </div>

                    <h4 style="color: #c9d1d9; font-weight: 400; margin-top: 35px; margin-bottom: 15px;">🎨 Advanced настройки</h4>
                    <p>Чтобы модель была стабильной, зафиксируйте:</p>
                    <ul style="padding-left: 20px; list-style-type: none; margin: 15px 0; display: flex; flex-direction: column; gap: 5px;">
                        <li>• <b>Лицо:</b> форма, брови, губы, нос</li>
                        <li>• <b>Тело:</b> пропорции, рост</li>
                        <li>• <b>Стиль:</b> причёска, аксессуары, одежда</li>
                    </ul>
                    <p>Эти элементы становятся визуальными якорями персонажа.</p>

                    <h4 style="color: #c9d1d9; font-weight: 400; margin-top: 35px; margin-bottom: 15px;">🎬 Шаг 2. Контент в Nano Banana</h4>
                    <p>На этом этапе ты начинаешь оживлять свою AI-модель. Здесь создаётся контент: фотографии и разные образы. В дальнейшем это используется для продвижения аккаунта и набора аудитории.</p>

                    <h4 style="color: #c9d1d9; font-weight: 400; margin-top: 35px; margin-bottom: 15px;">🚀 Необычные образы как инструмент</h4>
                    <p>Ещё один способ усилить контент — использовать нестандартные образы. Такие образы:</p>
                    <ul style="padding-left: 20px; list-style-type: none; margin: 15px 0; display: flex; flex-direction: column; gap: 5px;">
                        <li>✨ выделяются среди обычного контента</li>
                        <li>✨ сильнее привлекают внимание</li>
                        <li>✨ могут давать больше охватов</li>
                    </ul>

                    <h4 style="color: #c9d1d9; font-weight: 400; margin-top: 35px; margin-bottom: 15px;">📱 Настройки генерации</h4>
                    <p>Перед генерацией выбирается формат:</p>
                    <ul style="padding-left: 20px; list-style-type: none; margin: 15px 0; display: flex; flex-direction: column; gap: 8px;">
                        <li>🎞️ <b>9:16</b> — для TikTok / Reels / Shorts</li>
                        <li>🖼️ <b>1:1</b> — для аватаров и постов</li>
                    </ul>
                    <p>По качеству: лучше сделать несколько качественных (высокое) генераций, чем много случайных (низкое).</p>

                    <div style="background: linear-gradient(135deg, rgba(56, 189, 248, 0.12) 0%, rgba(129, 140, 248, 0.08) 100%); border: 1px solid rgba(56, 189, 248, 0.3); padding: 20px; border-radius: 14px; margin-top: 40px; margin-bottom: 20px;">
                        <h4 style="margin: 0 0 12px 0; color: #38bdf8; font-weight: 400;">🧠 Итог</h4>
                        <p style="margin: 0; line-height: 1.6;">После выполнения этих шагов у тебя появляется стабильная AI-модель и узнаваемый персонаж. Фактически ты создаёшь цифровую личность, которую можно развивать как полноценного инфлюенсера.</p>
                    </div>
                </div>
            </div>
            <button class="btn-open-lesson" onclick="handleNextStep('prompts')">Далее: Промты →</button>
        </div>

        <div id="lesson-tab-prompts" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:400;">💎 Библиотека Промтов</h3>
            <p style="color:#cbd5e1; font-size:0.9rem; margin-bottom: 25px;">Скопируйте нужный промт и вставьте его в сервис генерации.</p>
            
            <div class="prompt-group">
                <div class="prompt-group-title">🧬 DNA Framework (Примеры)</div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Пример 1: Italian/Vitiligo Model</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.dna1)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.dna1}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Пример 2: Pink Pigtails Model</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.dna2)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.dna2}</div>
                    </div>
                </div>
            </div>

            <div class="prompt-group">
                <div class="prompt-group-title">🤖 Создание и Редактирование</div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">1. Создание уникальной модели</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.model1)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.model1}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">2. Переодевание (по референсу)</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.model2)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.model2}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">3. Увеличение груди (этап 1)</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.breast1)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.breast1}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">4. Увеличение груди (этап 2)</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.breast2)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.breast2}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">5. Реалистичный человек из арта</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.realHuman)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.realHuman}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">6. Изменение деталей</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.editDetails)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.editDetails}</div>
                    </div>
                </div>
            </div>

            <div class="prompt-group">
                <div class="prompt-group-title">📸 Создание Контента</div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Универсальный повтор позы</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.universal)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.universal}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Промт для каруселей</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.carousel)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.carousel}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Переодевание в любой образ</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.outfit)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.outfit}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Модель + Локация + Поза</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.locPose)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.locPose}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Кастомная сцена на фото</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.scene)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.scene}</div>
                    </div>
                </div>
            </div>

            <div class="prompt-group">
                <div class="prompt-group-title">🎞️ Тренды</div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Ухудшение внешности</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.aging)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.aging}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Трендовое фото с Polaroid</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.polaroid)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.polaroid}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Детское фото</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.childhood)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.childhood}</div>
                    </div>
                </div>
            </div>

            <div class="prompt-group" style="margin-bottom: 0;">
                <div class="prompt-group-title">🎬 Kling (Видео)</div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Промт для Танцев</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.videoDance)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.videoDance}</div>
                    </div>
                </div>
                <div class="prompt-card">
                    <div class="prompt-card-header" onclick="this.nextElementSibling.classList.toggle('hidden')">
                        <span class="prompt-card-title">Промт для Липсингов</span>
                        <button class="btn-copy-prompt" onclick="event.stopPropagation(); copyPrompt(this, PROMPT_LIBRARY.videoLip)">Копировать</button>
                    </div>
                    <div class="prompt-card-body hidden">
                        <div class="prompt-text">${PROMPT_LIBRARY.videoLip}</div>
                    </div>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top: 30px;" onclick="handleNextStep('quiz')">Далее: Квиз →</button>
        </div>
        
        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-1">Проверь себя</h3>
            <div id="quiz-container-1">
                <!-- Quiz questions will be rendered here -->
            </div>
            <div id="quiz-feedback-1" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
        </div>`;
}

// Helper function to render Lesson 2 specific content
function renderLesson2Special(idx, lesson) {
    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('video')">🎥 Видео</button>
            <button class="lesson-tab" onclick="switchLessonTab('pres')">📊 Презентация</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-video" class="lesson-tab-content active glass">
            <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 20px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                <video id="lesson-video-main" controls playsinline style="width:100%; height:100%; object-fit: cover;">
                    <source src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%202-1.mp4" type="video/mp4">
                    Ваш браузер не поддерживает видео.
                </video>
            </div>
            <div class="selectable-content" data-section="video-desc" data-lesson-id="${idx}">
                <p style="color:#cbd5e1; font-size:16px; line-height:1.6;">В этом видео пошагово, создаем TikTok-аккаунт с нуля и не словить проблемы на старте.</p>
            </div>
            <button class="btn-open-lesson" style="margin-top: 25px;" onclick="handleNextStep('pres')">Далее: Презентация →</button>
        </div>

        <div id="lesson-tab-pres" class="lesson-tab-content hidden glass" style="padding: 20px; text-align: center;">
            <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 30px 20px; margin-bottom: 20px;">
                <div style="font-size: 40px; margin-bottom: 15px;">📄</div>
                <h3 style="margin: 0 0 10px 0; color: #fff; font-size: 1.1rem;">Презентация урока</h3>
                <p style="margin: 0 0 20px 0; color: #94a3b8; font-size: 0.9rem; line-height: 1.4;">
                    Откройте полную версию презентации во встроенном плеере.
                </p>
                <button class="btn-course-start" onclick="openPdfViewer('Neuro-Academy2.pdf')" style="width: auto; padding: 12px 25px;">
                    👁️ Открыть презентацию
                </button>
            </div>
            <button class="btn-open-lesson" style="background: rgba(255,255,255,0.05);" onclick="handleNextStep('notes')">Далее: Конспект →</button>
        </div>
        
        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:18px; margin-bottom:15px; font-weight:600;">📒 Конспект урока</h3>
            <div class="selectable-content" data-section="summary" data-lesson-id="${idx}">
                <div style="line-height:1.6; font-size:16px; color:#cbd5e1;">
                    <h2 style="font-size:18px; color:#fff; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom:10px; margin-bottom:15px;">Прогрев аудитории в TikTok</h2>
                    <p>Прогрев — это стратегия публикации контента, которая формирует интерес и доверие аудитории перед монетизацией.</p>
                    <p>Если аккаунт сразу начинает продавать или публиковать однотипный контент, алгоритмы и аудитория воспринимают его хуже.</p>
                    <p>Поэтому важно сначала выстроить правильную систему контента.</p>
                    
                    <h3 style="font-size:16px; color:#fff; margin-top:20px;">Почему прогрев важен</h3>
                    <p>Алгоритмы TikTok продвигают аккаунты, которые:</p>
                    <ul style="padding-left: 20px; margin-bottom: 15px;">
                        <li>регулярно публикуют контент</li>
                        <li>удерживают внимание зрителя</li>
                        <li>вызывают эмоции</li>
                        <li>формируют интерес к аккаунту</li>
                    </ul>
                    <p>Если контент вызывает реакцию, алгоритм начинает показывать видео большему количеству людей.</p>
                    
                    <h3 style="font-size:16px; color:#fff; margin-top:20px;">Основная цель прогрева</h3>
                    <p>Прогрев нужен для того, чтобы:</p>
                    <ul style="padding-left: 20px; margin-bottom: 15px;">
                        <li>создать интерес к аккаунту</li>
                        <li>сформировать доверие</li>
                        <li>увеличить охваты</li>
                        <li>подготовить аудиторию к переходу в профиль</li>
                    </ul>
                    
                    <h3 style="font-size:16px; color:#fff; margin-top:20px;">Как работает система прогрева</h3>
                    <p>Правильный прогрев строится на нескольких типах контента. Например:</p>
                    <ul style="padding-left: 20px; margin-bottom: 15px;">
                        <li><strong>Развлекательный контент</strong>: Помогает привлечь новую аудиторию.</li>
                        <li><strong>Визуальный контент</strong>: Показывает образ и стиль аккаунта.</li>
                        <li><strong>Контент с эмоцией</strong>: Создаёт реакцию и комментарии.</li>
                    </ul>
                    
                    <h3 style="font-size:16px; color:#fff; margin-top:20px;">Что важно учитывать</h3>
                    <p>При создании контента важно:</p>
                    <ul style="padding-left: 20px; margin-bottom: 15px;">
                        <li>публиковать регулярно</li>
                        <li>не менять стиль аккаунта слишком часто</li>
                        <li>создать контент, который легко воспринимается в первые секунды</li>
                    </ul>
                    <p>Первые 1–2 секунды видео играют ключевую роль. Именно в этот момент пользователь решает — смотреть дальше или пролистать.</p>
                    
                    <h3 style="font-size:16px; color:#fff; margin-top:20px;">Результат правильного прогрева</h3>
                    <p>Если система выстроена правильно, аккаунт начинает:</p>
                    <ul style="padding-left: 20px; margin-bottom: 15px;">
                        <li>полувать больше охватов</li>
                        <li>быстрее набирать аудиторию</li>
                        <li>формировать интерес к профилю</li>
                    </ul>
                    <p>Это создаёт основу для дальнейшей монетизации.</p>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top: 30px;" onclick="handleNextStep('quiz')">Далее: Квиз →</button>
        </div>
        
        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:18px; margin-bottom:15px; font-weight:600;" id="quiz-title-2">Проверь себя</h3>
            <div id="quiz-container-2">
                <!-- Quiz questions will be rendered here -->
            </div>
            <div id="quiz-feedback-2" style="margin-top: 15px; font-size: 14px; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
        </div>`;
}

// Function to open lesson detail
function openLessonDetail(idx) {
    idx = parseInt(idx);
    const lesson = lessons[idx];
    const completed = getLessonsProgress();
    const isDone = completed.includes(idx);
    const isUnlocked = idx === 0 || completed.includes(idx - 1);

    document.getElementById('lesson-detail-title').textContent = lesson.title;
    document.getElementById('lesson-detail-num').textContent = `Урок ${lesson.num}`;

    // Show floating button for Artemius
    const floatingBtn = document.getElementById('artemius-floating-btn');
    if (floatingBtn) {
        floatingBtn.classList.remove('hidden');
    }

    let bodyContent = '';
    if (idx === 0) {
        bodyContent = renderLesson0Special(idx, lesson);
    } else if (idx === 1) {
        bodyContent = renderLesson1Special(idx, lesson);
    } else if (idx === 2) {
        bodyContent = renderLesson2Special(idx, lesson);
    } else if (idx === 3) {
        bodyContent = renderLesson3Special(idx, lesson);
    } else if (idx === 4) {
        bodyContent = renderLesson4Special(idx, lesson);
    } else if (idx === 5) {
        bodyContent = renderLesson5Special(idx, lesson);
    } else if (idx === 6) {
        bodyContent = renderLesson6Special(idx, lesson);
    } else if (idx === 7) {
        bodyContent = renderLesson7Special(idx, lesson);
    } else if (idx === 8) {
        bodyContent = renderLesson8Special(idx, lesson);
    } else if (idx === 9) {
        bodyContent = renderLesson9Special(idx, lesson);
    } else if (idx === 10) {
        bodyContent = renderLesson10Special(idx, lesson);
    } else {
        bodyContent = `
        <div class="lesson-detail-desc glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="${idx}">
                <p style="white-space:pre-line; line-height:1.8; font-size:0.95rem; color:#cbd5e1;">${lesson.desc}</p>
            </div>
        </div>`;
    }

    const hasCustomButton = [4, 6, 7, 8, 9, 10].includes(idx);

    document.getElementById('lesson-detail-body').innerHTML = `
        ${bodyContent}
        ${!hasCustomButton ? `
        <div style="margin-top: 20px;" id="lesson-completion-area">
            ${isDone
                ? `<button class="btn-complete-lesson done" disabled>✅ Урок выполнен</button>`
                : isUnlocked
                    ? `<button id="btn-complete-lesson-main" class="btn-complete-lesson" ${idx === 0 || idx === 1 || idx === 2 || idx === 3 ? 'disabled style="opacity:0.5"' : ''} onclick="completeLessonFromDetail(${idx})">Выполнить задание</button>`
                    : `<p class="lesson-locked-note">🔒 Сначала пройди предыдущий урок</p>`
            }
        </div>` : ''}`;

    if (idx === 0) renderQuiz0();
    if (idx === 1) renderQuiz1();
    if (idx === 2) renderQuiz2();
    if (idx === 3) renderQuiz3();
    if (idx === 4) renderQuiz4();
    if (idx === 6) renderQuiz6();
    if (idx === 7) renderQuiz7();
    if (idx === 8) renderQuiz8();
    if (idx === 9) renderQuiz9();
    if (idx === 10) renderQuiz10();

    document.getElementById('lesson-detail-screen').classList.remove('hidden');
    if (tg.HapticFeedback) tg.HapticFeedback.selectionChanged();
}

function playLessonVideo(url) {
    const video = document.getElementById('lesson-video-main');
    if (video) {
        video.src = url;
        video.load();
        video.play();
        // Scroll to video
        video.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function openPdfViewer(src) {
    const modal = document.getElementById('pdf-modal');
    const content = document.getElementById('pdf-viewer-content');
    modal.classList.remove('hidden');

    // Show loader while content settles
    content.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:#94a3b8;">
            <div class="loading-spinner" style="width:40px; height:40px; border:3px solid rgba(255,255,255,0.1); border-top-color:#38bdf8; border-radius:50%; animation:spin 1s linear infinite; margin-bottom:15px;"></div>
            <span>Загрузка...</span>
        </div>
    `;

    // Determine if it's a full URL or just a filename
    let finalUrl = src;
    if (!src.startsWith('http') && !src.startsWith('/') && !src.startsWith('data:')) {
        finalUrl = '/app/' + src;
    }

    setTimeout(() => {
        content.innerHTML = `
            <object data="${finalUrl}" type="application/pdf" style="width:100%; height:100%;">
                <iframe src="${finalUrl}" style="width:100%; height:100%; border:none;">
                    <p>Браузер не поддерживает PDF. <a href="${finalUrl}" target="_blank">Скачать</a></p>
                </iframe>
            </object>`;
    }, 400);

    if (tg.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
}

function closePdfViewer() {
    const modal = document.getElementById('pdf-modal');
    const content = document.getElementById('pdf-viewer-content');
    modal.classList.add('hidden');
    content.innerHTML = '';
}

function renderPresentationImages(lessonId) {
    const pageCount = PRESENTATIONS[lessonId];
    if (!pageCount || pageCount === 0) {
        return `<div style="padding:40px; text-align:center; color:#94a3b8;">Презентация для этого урока скоро появится.</div>`;
    }

    let imagesHtml = '';
    for (let i = 1; i <= pageCount; i++) {
        // Return to the automated naming p[NUM].jpg
        const src = `/app/assets/pres/lesson${lessonId}/p${i}.jpg?v=12.14`;
        imagesHtml += `
            <div class="pres-page-wrapper" style="margin-bottom:12px; background:rgba(255,255,255,0.02); min-height:200px; border-radius:12px; overflow:hidden; border:1px solid rgba(255,255,255,0.1); position:relative;">
                <div class="pres-skeleton" style="position:absolute; top:0; left:0; width:100%; height:100%; background:linear-gradient(90deg, transparent, rgba(255,255,255,0.03), transparent); animation: skeleton-shimmer 1.5s infinite;"></div>
                <img src="${src}" 
                     alt="Страница ${i}" 
                     style="width:100%; display:block; height:auto; position:relative; z-index:1;" 
                     onload="this.previousElementSibling.style.display='none'"
                     onerror="this.parentElement.innerHTML='<div style=\'padding:20px; text-align:center; color:#ef4444; font-size:0.8rem;\'>Не удалось загрузить страницу ${i}<br><button onclick=\'this.parentElement.parentElement.querySelector(\"img\").src=\"${src}&retry=\" + new Date().getTime()\' style=\'margin-top:10px; background:rgba(255,255,255,0.1); border:none; color:#fff; padding:6px 12px; border-radius:6px; cursor:pointer;\'>Повторить</button></div>'">
            </div>`;
    }

    return `
        <div class="presentation-container" style="width:100%; overflow-x:hidden; padding:12px 0;">
            <div class="pres-header" style="margin-bottom:15px; text-align:center; color:#38bdf8; font-size:0.85rem; background:rgba(56,189,248,0.1); padding:8px; border-radius:8px; border:1px solid rgba(56,189,248,0.2);">
                📖 Листайте вниз для просмотра (${pageCount} стр.)
            </div>
            <div class="pres-feed">
                ${imagesHtml}
            </div>
            <div style="text-align:center; margin-top:20px; padding:20px 0; border-top:1px solid rgba(255,255,255,0.05);">
                 <p style="color:#64748b; font-size:0.8rem; margin-bottom:12px;">Презентация завершена</p>
                 <button class="btn-copy-prompt" style="background:rgba(255,255,255,0.05); font-size:0.85rem; padding:10px 20px;" onclick="window.open(lessonId === 1 ? '/app/Neuro-Academy.pdf' : '/app/presentation-lesson2.pdf', '_blank')">
                    📥 Скачать оригинал (PDF)
                 </button>
            </div>
        </div>
    `;
}

function completeLessonFromDetail(idx) {
    const completed = getLessonsProgress();
    if (!completed.includes(idx)) {
        completed.push(idx);
        saveLessonsProgress(completed);

        // Celebrate for new completion!
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#38bdf8', '#818cf8', '#22c55e']
            });
        }
    }
    tg.HapticFeedback?.notificationOccurred('success');
    // Refresh the detail view to show completed state
    openLessonDetail(idx);
}

const quizData0 = [
    { q: "Как правильно проходить курс?", a: 1, options: ["Смотреть все уроки подряд, не выполняя задания", "Идти строго по порядку и выполнять действия на практике", "Начать с любого урока, который кажется интересным"] },
    { q: "Что необходимо сделать, чтобы открыть следующий урок?", a: 1, options: ["Подождать 24 часа", "Пройти Quiz после урока", "Написать комментарий под уроком"] },
    { q: "Что можно сделать, выделив текст в уроке?", a: 1, options: ["Скачать видео урока", "Добавить текст в заметки или задать вопрос Artemius", "Перейти к следующему уроку"] },
    { q: "Где можно задать вопрос Artemius во время урока?", a: 0, options: ["В правом нижнем углу через иконку Artemius", "Только в конце курса", "Только после прохождения всех уроков"] },
    { q: "Для чего в курсе используется раздел заметок?", a: 1, options: ["Чтобы скачивать уроки на компьютер", "Чтобы сохранять важные фрагменты текста и делать личные конспекты", "Чтобы открывать следующий урок быстрее"] }
];

let currentQuizStep0 = 0;
let quizAnswers0 = [];
let currentSelectedOption0 = null; // Track selection state explicitly

function renderQuiz0() {
    const container = document.getElementById('quiz-container-0');
    const title = document.getElementById('quiz-title-0');
    if (!container) return;

    // If quiz is finished and passed, show success state

    if (currentQuizStep0 >= quizData0.length) {
        showQuiz0Results();
        return;
    }

    const item = quizData0[currentQuizStep0];
    if (title) title.textContent = `Вопрос ${currentQuizStep0 + 1} из ${quizData0.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#c9d1d9; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-0" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption0 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-0-${oIdx}"
                             onclick="selectQuiz0Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz0Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz0Option = function (idx) {
    currentSelectedOption0 = idx;

    // Explicitly update UI classes for immediate visual feedback
    const wrapper = document.getElementById('quiz-options-wrapper-0');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }

    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz0Step = function () {
    if (currentSelectedOption0 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }

    quizAnswers0[currentQuizStep0] = currentSelectedOption0;
    currentSelectedOption0 = null; // Reset for next question
    currentQuizStep0++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz0();
};

function showQuiz0Results() {
    const container = document.getElementById('quiz-container-0');
    const feedback = document.getElementById('quiz-feedback-0');
    const mainBtn = document.getElementById('btn-complete-lesson-main');

    let correctCount = 0;
    quizData0.forEach((item, idx) => {
        if (quizAnswers0[idx] === item.a) correctCount++;
    });

    const isSuccess = correctCount >= 4; // 4 out of 5 to pass

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isSuccess ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData0.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isSuccess
            ? 'Поздравляем! Ты успешно прошел вводный квиз и готов к созданию своей AI-модели.'
            : 'Нужно еще немного повторить материал. Попробуй еще раз!'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz0()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isSuccess) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Теперь ты готов к следующему шагу.";
            if (mainBtn) {
                mainBtn.disabled = false;
                mainBtn.style.opacity = "1";
                mainBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#fca5a5';
            feedback.textContent = "Попробуй еще раз, чтобы закрепить знания.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

window.resetQuiz0 = function () {
    currentQuizStep0 = 0;
    quizAnswers0 = [];
    currentSelectedOption0 = null;
    const feedback = document.getElementById('quiz-feedback-0');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    renderQuiz0();
};

// ===== LESSON 1 SPECIAL LOGIC =====

const quizData1 = [
    { q: "1️⃣ С чего начинается создание AI-модели?", a: 2, options: ["А) С создания аккаунта в TikTok", "В) С генерации контента", "С) С создания самой AI-модели"] },
    { q: "2️⃣ Какой сервис используется для создания AI-инфлюенсера?", a: 0, options: ["А) Higgsfield", "В) Canva", "С) CapCut"] },
    { q: "3️⃣ Для чего создаётся AI-модель?", a: 0, options: ["А) Для создания контента в соцсетях", "В) Для монтажа видео", "С) Для обработки музыки"] },
    { q: "4️⃣ Что важнее при создании AI-модели?", a: 1, options: ["А) Идеальная красота", "В) Уникальность и узнаваемость", "С) Максимальное количество генераций"] },
    { q: "5️⃣ Что может сделать модель более узнаваемой?", a: 0, options: ["А) Уникальные детали внешности", "В) Случайные генерации", "С) Частая смена внешности"] },
    { q: "6️⃣ Какие детали могут усилить реализм модели?", a: 0, options: ["А) Веснушки или родинки", "В) Сильный фотошоп", "С) Размытые изображения"] },
    { q: "7️⃣ Какой формат изображения чаще всего используется для TikTok и Reels?", a: 1, options: ["А) 1:1", "В) 9:16", "С) 16:9"] },
    { q: "8️⃣ Для чего используются необычные образы?", a: 1, options: ["А) Чтобы модель выглядела случайно", "В) Чтобы усилить внимание и охваты", "С) Чтобы уменьшить количество контента"] },
    { q: "9️⃣ Что позволяет делать AI-модель?", a: 0, options: ["А) Создавать контент 24/7", "В) Монтаж фильмов", "С) Записывать музыку"] },
    { q: "🔟 Какая главная цель создания AI-персонажа?", a: 1, options: ["А) Сделать красивую картинку", "В) Создать узнаваемого персонажа", "С) Сделать больше генераций"] }
];

let currentQuizStep1 = 0;
let quizAnswers1 = [];
let currentSelectedOption1 = null;

function renderQuiz1() {
    const container = document.getElementById('quiz-container-1');
    const title = document.getElementById('quiz-title-1');
    if (!container) return;

    if (currentQuizStep1 >= quizData1.length) {
        showQuiz1Results();
        return;
    }

    const item = quizData1[currentQuizStep1];
    if (title) title.textContent = `Вопрос ${currentQuizStep1 + 1} из ${quizData1.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#c9d1d9; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-1" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption1 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-1-${oIdx}"
                             onclick="selectQuiz1Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz1Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz1Option = function (idx) {
    currentSelectedOption1 = idx;
    const wrapper = document.getElementById('quiz-options-wrapper-1');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }
    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz1Step = function () {
    if (currentSelectedOption1 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }
    quizAnswers1[currentQuizStep1] = currentSelectedOption1;
    currentSelectedOption1 = null;
    currentQuizStep1++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz1();
};

function showQuiz1Results() {
    const container = document.getElementById('quiz-container-1');
    const feedback = document.getElementById('quiz-feedback-1');
    const mainBtn = document.getElementById('btn-complete-lesson-main');

    let correctCount = 0;
    quizData1.forEach((item, idx) => {
        if (quizAnswers1[idx] === item.a) correctCount++;
    });

    const isSuccess = correctCount >= 8;

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isSuccess ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData1.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isSuccess
            ? 'Отлично! Ты успешно справился с заданиями. Теперь ты готов к созданию своей AI-модели!'
            : 'К сожалению, этого недостаточно. Нужно минимум 8 правильных ответов.'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz1()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isSuccess) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Кнопка «Урок пройден» разблокирована.";
            if (mainBtn) {
                mainBtn.disabled = false;
                mainBtn.style.opacity = "1";
                mainBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#fca5a5';
            feedback.textContent = "Попробуй еще раз.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

window.resetQuiz1 = function () {
    currentQuizStep1 = 0;
    quizAnswers1 = [];
    currentSelectedOption1 = null;
    const feedback = document.getElementById('quiz-feedback-1');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    renderQuiz1();
};


// ===== LESSON 2 SPECIAL LOGIC =====

const quizData2 = [
    { q: "1️⃣ Для чего нужен прогрев аудитории?", a: 1, options: ["A) Чтобы сразу продавать", "B) Чтобы создать интерес и доверие", "C) Чтобы просто заполнить аккаунт"] },
    { q: "2️⃣ Что лучше воспринимают алгоритмы TikTok?", a: 0, options: ["A) Регулярный и цепляющий контент", "B) Случайные редкие видео", "C) Только длинные ролики"] },
    { q: "3️⃣ Что особенно важно в начале видео?", a: 1, options: ["A) Последние секунды", "B) Первые 1–2 секунды", "C) Только описание под роликом"] },
    { q: "4️⃣ Что даёт правильный прогрев аккаунта?", a: 0, options: ["A) Больше охватов и интерес к профилю", "B) Только красивую ленту", "C) Только больше подписок без просмотров"] },
    { q: "5️⃣ Какой контент помогает привлекать новую аудиторию?", a: 0, options: ["A) Развлекательный", "B) Случайный", "C) Повтор одного и того же видео"] },
    { q: "6️⃣ Что важно для сильного прогрева?", a: 2, options: ["A) Часто менять стиль аккаунта", "B) Публиковать контент без системы", "C) Соблюдать регулярность и единый стиль"] }
];

let currentQuizStep2 = 0;
let quizAnswers2 = [];
let currentSelectedOption2 = null;

function renderQuiz2() {
    const container = document.getElementById('quiz-container-2');
    const title = document.getElementById('quiz-title-2');
    if (!container) return;

    if (currentQuizStep2 >= quizData2.length) {
        showQuiz2Results();
        return;
    }

    const item = quizData2[currentQuizStep2];
    if (title) title.textContent = `Вопрос ${currentQuizStep2 + 1} из ${quizData2.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#fff; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-2" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption2 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-2-${oIdx}"
                             onclick="selectQuiz2Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz2Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz2Option = function (idx) {
    currentSelectedOption2 = idx;
    const wrapper = document.getElementById('quiz-options-wrapper-2');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }
    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz2Step = function () {
    if (currentSelectedOption2 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }
    quizAnswers2[currentQuizStep2] = currentSelectedOption2;
    currentSelectedOption2 = null;
    currentQuizStep2++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz2();
};

function showQuiz2Results() {
    const container = document.getElementById('quiz-container-2');
    const feedback = document.getElementById('quiz-feedback-2');
    const mainBtn = document.getElementById('btn-complete-lesson-main');

    let correctCount = 0;
    quizData2.forEach((item, idx) => {
        if (quizAnswers2[idx] === item.a) correctCount++;
    });

    const isSuccess = correctCount >= 5; // 5 out of 6 to pass

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isSuccess ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData2.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isSuccess
            ? 'Поздравляем! Ты успешно освоил основы прогрева и готов к масштабированию.'
            : 'Нужно минимум 5 правильных ответов, чтобы закрепить материал. Попробуй еще раз!'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz2()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isSuccess) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Теперь ты профи 2.0.";
            if (mainBtn) {
                mainBtn.disabled = false;
                mainBtn.style.opacity = "1";
                mainBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#fca5a5';
            feedback.textContent = "Попробуй еще раз, чтобы закрепить знания.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

window.resetQuiz2 = function () {
    currentQuizStep2 = 0;
    quizAnswers2 = [];
    currentSelectedOption2 = null;
    const feedback = document.getElementById('quiz-feedback-2');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    renderQuiz2();
};



// Navigation between internal lesson tabs
window.handleNextStep = function (nextTab) {
    const tabs = document.querySelectorAll('.lesson-tab');
    let targetBtn = null;
    tabs.forEach(btn => {
        if (btn.getAttribute('onclick')?.includes(`'${nextTab}'`)) {
            targetBtn = btn;
        }
    });

    if (targetBtn) {
        // We simulate a click to trigger switchLessonTab with correct context (event.currentTarget)
        targetBtn.click();
    } else {
        // Fallback if button not found
        switchLessonTab(nextTab);
    }
};

window.switchLessonTab = function (tabName, evt) {
    document.querySelectorAll('.lesson-tab').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.lesson-tab-content').forEach(content => content.classList.add('hidden'));

    const floatingArtemius = document.getElementById('artemius-floating-btn');
    if (floatingArtemius) {
        if (tabName === 'quiz') {
            floatingArtemius.classList.add('hidden');
        } else {
            // Show only if we are still in lesson detail screen
            const isDetailVisible = !document.getElementById('lesson-detail-screen').classList.contains('hidden');
            if (isDetailVisible) floatingArtemius.classList.remove('hidden');
        }
    }

    const currentEvt = evt || (typeof event !== 'undefined' ? event : null);

    if (currentEvt && currentEvt.currentTarget && currentEvt.currentTarget.classList.contains('lesson-tab')) {
        currentEvt.currentTarget.classList.add('active');
    } else {
        // Find the button if event is missing (e.g. direct call)
        const targetBtn = document.querySelector(`.lesson-tab[onclick*="'${tabName}'"]`);
        if (targetBtn) targetBtn.classList.add('active');
    }

    const target = document.getElementById(`lesson-tab-${tabName}`);
    if (target) {
        target.classList.remove('hidden');
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (tabName === 'quiz') {
        const detailNum = document.getElementById('lesson-detail-num').textContent;
        if (detailNum.includes('Урок 0')) renderQuiz0();
        if (detailNum.includes('Урок 1')) renderQuiz1();
        if (detailNum.includes('Урок 2')) renderQuiz2();
        if (detailNum.includes('Урок 3')) renderQuiz3();
        if (detailNum.includes('Урок 4')) renderQuiz4();
        if (detailNum.includes('Урок 5')) { /* No quiz */ }
        if (detailNum.includes('Урок 6')) renderQuiz6();
        if (detailNum.includes('Урок 7')) renderQuiz7();
        if (detailNum.includes('Урок 8')) renderQuiz8();
        if (detailNum.includes('Урок 9')) renderQuiz9();
        if (detailNum.includes('Урок 10')) renderQuiz10();
    }

    if (tg.HapticFeedback) tg.HapticFeedback.selectionChanged();
};

document.getElementById('btn-back-lesson-detail').onclick = () => {
    // Stop any playing video
    const mainVideo = document.getElementById('lesson-video-main');
    if (mainVideo) {
        mainVideo.pause();
    }
    const video0 = document.getElementById('lesson-video-0');
    if (video0) {
        video0.pause();
        video0.currentTime = 0;
    }

    document.getElementById('lesson-detail-screen').classList.add('hidden');
    document.getElementById('artemius-floating-btn').classList.add('hidden');
    renderLessons();
};

// ===== TEXT SELECTION & CONTEXT MENU =====
let currentSelectionText = '';
let currentCourseId = 'ai-model-2.0';
let currentLessonId = 0;
let currentSectionType = 'summary';

const selMenu = document.getElementById('selection-menu');

function handleSelection() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.toString().trim() === '') {
        hideSelectionMenu();
        return;
    }

    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;

    // Check if selection is inside .lesson-detail-content (lesson detail body)
    // and NOT inside a quiz container
    const detailBody = container.nodeType === 3 ? container.parentNode.closest('#lesson-detail-body') : container.closest('#lesson-detail-body');
    const isInsideQuiz = container.nodeType === 3 ? container.parentNode.closest('.lesson-tab-content[id*="quiz"]') : container.closest('.lesson-tab-content[id*="quiz"]');
    
    if (!detailBody || isInsideQuiz) {
        hideSelectionMenu();
        return;
    }

    // Save context
    currentSelectionText = selection.toString().trim();

    const selectableAnchor = container.nodeType === 3
        ? container.parentNode.closest('.selectable-content')
        : container.closest('.selectable-content');

    if (selectableAnchor) {
        currentLessonId = parseInt(selectableAnchor.getAttribute('data-lesson-id') || '0');
        currentSectionType = selectableAnchor.getAttribute('data-section') || 'summary';
    } else {
        // Fallback or generic content inside lesson body
        // We can try to get lesson ID from the screen header if needed
        const detailNum = document.getElementById('lesson-detail-num')?.textContent || '';
        const match = detailNum.match(/Урок (\d+)/);
        currentLessonId = match ? parseInt(match[1]) : 0;
        currentSectionType = 'general';
    }

    // Position menu
    const rect = range.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
        // Position slightly above the selection
        const top = rect.top + window.scrollY - 10;
        const left = rect.left + window.scrollX + (rect.width / 2);

        selMenu.style.top = `${top}px`;
        selMenu.style.left = `${left}px`;
        selMenu.classList.remove('hidden');
    }
}

function hideSelectionMenu() {
    selMenu.classList.add('hidden');
}

// Debounced selection listener for performance and stability on mobile
let selTimeout;
document.addEventListener('selectionchange', () => {
    clearTimeout(selTimeout);
    selTimeout = setTimeout(handleSelection, 200);
});

// Also trigger on touchend/mouseup as fallbacks
document.addEventListener('mouseup', () => { setTimeout(handleSelection, 50); });
document.addEventListener('touchend', () => { setTimeout(handleSelection, 50); });

// Hide menu if clicked outside
document.addEventListener('mousedown', (e) => {
    if (!selMenu.contains(e.target)) {
        hideSelectionMenu();
    }
});

// ===== BOTTOM SHEETS MODALS =====
window.closeSheets = function () {
    document.getElementById('note-modal').classList.add('hidden');
    document.getElementById('ask-modal').classList.add('hidden');
    window.getSelection()?.removeAllRanges(); // Clear selection when closing
};

document.getElementById('btn-sel-note').onclick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    hideSelectionMenu();
    document.getElementById('note-selected-text').textContent = currentSelectionText;
    document.getElementById('note-comment-input').value = '';
    document.getElementById('note-modal').classList.remove('hidden');
};

document.getElementById('btn-sel-ask').onclick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    hideSelectionMenu();
    openAskModal(currentSelectionText);
};

// ===== API CALLS FOR SELECTION MENUS =====

document.getElementById('btn-save-course-note').onclick = async () => {
    const btn = document.getElementById('btn-save-course-note');
    const comment = document.getElementById('note-comment-input').value;

    btn.disabled = true;
    btn.textContent = 'Сохранение...';

    try {
        const res = await fetch(`/course-note`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: userId,
                course_id: currentCourseId,
                lesson_id: currentLessonId,
                section_type: currentSectionType,
                selected_text: currentSelectionText,
                user_comment: comment
            })
        });

        if (res.ok) {
            btn.textContent = '✅ Заметка сохранена';
            tg.HapticFeedback?.notificationOccurred('success');
            setTimeout(() => {
                closeSheets();
                loadData(); // REFRESH THE TAB
                btn.disabled = false;
                btn.textContent = 'Сохранить заметку';
            }, 1000);
        } else {
            throw new Error('Server error');
        }
    } catch (e) {
        btn.textContent = '❌ Ошибка';
        setTimeout(() => {
            btn.disabled = false;
            btn.textContent = 'Сохранить заметку';
        }, 2000);
    }
};

document.getElementById('btn-ask-artemius').onclick = async () => {
    const btn = document.getElementById('btn-ask-artemius');
    const comment = document.getElementById('ask-comment-input').value;
    const respContainer = document.getElementById('ai-response-container');
    const respText = document.getElementById('ai-response-text');

    if (!comment.trim()) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }

    btn.disabled = true;
    btn.textContent = 'Артемиус думает...';
    respContainer.classList.add('hidden');

    try {
        const res = await fetch(`/ask-artemius`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: userId,
                course_id: currentCourseId,
                lesson_id: currentLessonId,
                section_type: currentSectionType,
                selected_text: currentSelectionText,
                user_comment: comment
            })
        });

        const data = await res.json();
        if (res.ok && data.response) {
            respText.textContent = data.response;
            respContainer.classList.remove('hidden');
            btn.textContent = 'Отправить новый вопрос';
            btn.disabled = false;
            tg.HapticFeedback?.notificationOccurred('success');
            document.getElementById('ask-comment-input').value = '';
        } else {
            throw new Error('Server error');
        }
    } catch (e) {
        btn.textContent = '❌ Ошибка связи с ИИ';
        setTimeout(() => {
            btn.disabled = false;
            btn.textContent = 'Отправить вопрос';
        }, 2000);
    }
};

window.copyPrompt = function (btn, text) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = btn.textContent;
        btn.textContent = '✅ Скопировано';
        btn.classList.add('copied');
        if (tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');

        setTimeout(() => {
            btn.textContent = originalText;
            btn.classList.remove('copied');
        }, 2000);
    }).catch(err => {
        console.error('Copy failed:', err);
    });
};

// ===== LESSON 3 SPECIAL LOGIC (v13.0) =====

function renderLesson3Special(idx, lesson) {
    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('video')">🎥 Видео</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('prompts')">💡 Промты</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <!-- VIDEO TAB -->
        <div id="lesson-tab-video" class="lesson-tab-content active glass">
            <div class="video-section">
                <div class="video-section-title">Оживляем нашу AI-модель</div>
                
                <div class="video-item-v" style="margin-bottom: 25px;">
                    <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 12px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                        <video controls playsinline style="width:100%; height:100%;">
                            <source src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%203-1.mp4" type="video/mp4">
                        </video>
                    </div>
                    <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.5; padding: 0 5px;">
                        В этом видео мы начинаем самое важное - оживляем AI-модель и запускаем первые видео, которые будут стабильно заходить в TikTok и Instagram.
                    </p>
                </div>

                <div class="video-item-v" style="margin-bottom: 25px;">
                    <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 12px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                        <video controls playsinline style="width:100%; height:100%;">
                            <source src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%203-2.mp4" type="video/mp4">
                        </video>
                    </div>
                    <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.5; padding: 0 5px;">
                        В этом видео переходим к самому вкусному - трендовым видео и танцам, которые сейчас реально набирают охваты.
                    </p>
                </div>

                <div class="video-item-v" style="margin-bottom: 25px;">
                    <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 12px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                        <video controls playsinline style="width:100%; height:100%;">
                            <source src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%203-3.mp4" type="video/mp4">
                        </video>
                    </div>
                    <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.5; padding: 0 5px;">
                        В этом видео подключаем формат, который стабильно заходит на всех платформах - lip sync.
                    </p>
                </div>

                <div class="video-item-v" style="margin-bottom: 25px;">
                    <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 12px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                        <video controls playsinline style="width:100%; height:100%;">
                            <source src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%203-4.mp4" type="video/mp4">
                        </video>
                    </div>
                    <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.5; padding: 0 5px;">
                        Альтернативный урок по созданию видео с помощью Kling.ai.
                    </p>
                </div>
            </div>
            <button class="btn-open-lesson" onclick="switchLessonTab('notes')">Далее: Конспект →</button>
        </div>

        <!-- NOTES TAB -->
        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="3">
                <div style="line-height:1.6; font-size:0.95rem; color:#cbd5e1;">
                    <h2 style="font-size:1.2rem; color:#fff; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom:10px; margin-bottom:20px;">📚 Конспект урока</h2>
                    
                    <h3 style="color:#38bdf8; font-size:1.05rem; margin-top:20px;">🚀 Шаг 1. Оживляем AI-модель</h3>
                    <p>На первом этапе запускается сама AI-модель и создаются первые видео для социальных сетей. Важно подготовить модель так, чтобы видео выглядели живыми, а не как обычная генерация.</p>
                    
                    <h3 style="color:#38bdf8; font-size:1.05rem; margin-top:20px;">🔥 Шаг 2. Тренды и танцы</h3>
                    <p>Создание трендового контента (танцы, популярные видео) помогает алгоритмам лучше продвигать ваш профиль. Цель — адаптировать модель под текущие тренды платформ.</p>
                    
                    <h3 style="color:#38bdf8; font-size:1.05rem; margin-top:20px;">🎤 Шаг 3. Липсинги</h3>
                    <p>Lip Sync — эффективный формат, где модель синхронизирует губы с аудио. Он быстро набирает просмотры и выглядит нативно для алгоритмов.</p>
                    
                    <h3 style="color:#38bdf8; font-size:1.05rem; margin-top:20px;">🎬 Шаг 4. Создание через Kling.ai</h3>
                    <p>Альтернативный способ генерации через сервис Kling.ai: загрузка фото, написание промпта и выбор длительности видео.</p>
                    
                    <h3 style="color:#38bdf8; font-size:1.05rem; margin-top:20px;">✂️ Монтаж и Очистка</h3>
                    <p>Используйте CapCut для резки и наложения музыки. Перед публикацией <b>обязательно удаляйте метаданные</b> (через скриншот или сервисы), чтобы избежать проблем при загрузке.</p>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top: 25px;" onclick="switchLessonTab('prompts')">Далее: Промты →</button>
        </div>

        <!-- PROMPTS TAB -->
        <div id="lesson-tab-prompts" class="lesson-tab-content hidden glass" style="padding: 15px;">
            <div class="prompt-card" style="margin-bottom: 20px;">
                <div class="prompt-card-header" style="background: rgba(56, 189, 248, 0.1); border-color: rgba(56, 189, 248, 0.2);">
                    <span class="prompt-card-title" style="color: #38bdf8;">📋 Полный список промптов</span>
                    <button class="btn-copy-prompt" onclick="copyPrompt(this, PROMPT_LIBRARY.lesson3_full)">Копировать всё</button>
                </div>
                <div class="prompt-card-body" style="padding: 15px; background: rgba(0,0,0,0.2);">
                    <div class="prompt-text" style="white-space: pre-wrap; font-size: 0.85rem; line-height: 1.6; max-height: 500px; overflow-y: auto;">${PROMPT_LIBRARY.lesson3_full}</div>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top: 10px;" onclick="switchLessonTab('quiz')">Далее: Квиз →</button>
        </div>

        <!-- QUIZ TAB -->
        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-3">Проверь себя</h3>
            <div id="quiz-container-3"></div>
            <div id="quiz-feedback-3" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
        </div>
    `;
}


// ===== LESSON 5 SPECIAL LOGIC =====

function renderLesson5Special(idx, lesson) {
    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('notes')">📝 Конспект</button>
        </div>
        
        <div id="lesson-tab-notes" class="lesson-tab-content active glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="5">
                <h2 style="margin-top:0; color:#0ea5e9;">Контент - Промты - Фото</h2>
                <p style="color:#cbd5e1; margin-bottom: 20px;">В этом разделе собраны все необходимые материалы по промптам и контенту для вашей AI-модели.</p>
                
                <div class="video-item" onclick="openPdfViewer('[sliwbl] Канал с промтами.html')" style="display:flex; justify-content:space-between; align-items:center; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 12px; cursor: pointer; border: 1px solid rgba(255,255,255,0.1);">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span style="font-size: 1.5rem;">📁</span>
                        <div>
                            <div style="color: #fff; font-weight: 500;">📋 Канал с промтами</div>
                            <div style="font-size: 0.8rem; color: #94a3b8;">Открыть библиотеку промптов</div>
                        </div>
                    </div>
                    <span style="font-size:0.8rem; opacity:0.6;">Открыть ›</span>
                </div>
            </div>
            <p style="margin-top:25px; color:#94a3b8; font-size:0.85rem; font-style:italic; line-height: 1.4;">
                Изучите базу промптов и используйте их для создания качественного визуала. После изучения нажмите кнопку ниже.
            </p>
        </div>
    `;
}

// ===== LESSON 6 SPECIAL LOGIC =====

const LESSON_6_ASSETS = {
    video: "https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%206-1.mp4",
    videoDesc: "CRM после Fanvue: как масштабироваться без ручного хаоса.",
    presentations: [
        { title: "Общение с фанатами", file: "Общение.pdf" },
        { title: "Общение с фанатами 2", file: "Общение 2.pdf" }
    ]
};

function renderLesson6Special(idx, lesson) {
    const presList = LESSON_6_ASSETS.presentations.map(p => `
        <div class="video-item" onclick="openPdfViewer('${p.file}')" style="display:flex; justify-content:space-between; align-items:center;">
            <span>📊 ${p.title}</span>
            <span style="font-size:0.8rem; opacity:0.6;">Открыть ›</span>
        </div>
    `).join('');

    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('video')">🎥 Видео</button>
            <button class="lesson-tab" onclick="switchLessonTab('pres')">📊 Презентации</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-video" class="lesson-tab-content active glass">
            <div class="video-section">
                <div class="video-section-title">CRM И МАСШТАБИРОВАНИЕ</div>
                <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 15px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                    <video controls playsinline style="width:100%; height:100%;">
                        <source src="${LESSON_6_ASSETS.video}" type="video/mp4">
                    </video>
                </div>
                <p style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6; padding: 0 5px;">
                    ${LESSON_6_ASSETS.videoDesc}
                </p>
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('pres')">Далее: Презентации →</button>
        </div>

        <div id="lesson-tab-pres" class="lesson-tab-content hidden glass" style="padding: 15px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;">Библиотека презентаций</h3>
            <div class="video-grid" style="grid-template-columns: 1fr;">
                ${presList}
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('notes')">Далее: Конспект →</button>
        </div>

        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="6">
                <div style="line-height:1.6; font-size:0.95rem; color:#cbd5e1;">
                    <h2 style="font-size:1.2rem; color:#fff; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom:10px; margin-bottom:20px;">📚 Конспект урока</h2>
                    <p style="color:#38bdf8; font-weight:600;">Общение с фанатами и монетизация внимания</p>

                    <h3 style="color:#fff; margin-top:20px;">Основная идея общения</h3>
                    <p>Главная цель общения с фанатами — не просто переписка, а постепенное формирование эмоциональной связи, которая приводит к тратам денег.</p>
                    <p>Важно понимать ключевую мысль: <b>поклонники платят не за контент, а за ощущения и внимание, которое они получают.</b></p>
                    <p>Поэтому задача модели — создать ощущение личного общения и эксклюзивности.</p>

                    <h3 style="color:#fff; margin-top:20px;">Золотые правила общения</h3>
                    <p><b>1. Будьте дружелюбными и интересными</b><br>
                    Общение должно быть лёгким и приятным. Нужно поддерживать диалог и проявлять интерес к человеку. Однако важно помнить: цель общения — заработок, а не дружба.</p>
                    
                    <p><b>2. Каждое сообщение должно вести к деньгам</b><br>
                    Сообщения должны постепенно подталкивать фаната к: покупке контента, донату, подписке, заказу персонального материала. Нужно избегать длинных разговоров, которые не приводят к оплате.</p>
                    
                    <p><b>3. Формируйте эмоциональную привязанность</b><br>
                    Фанат должен чувствовать себя особенным. Для этого используются: неожиданные сообщения, внимание к его интересам, персональные обращения.</p>
                    <div style="background:rgba(255,255,255,0.03); border-radius:12px; padding:12px; margin:10px 0; border:1px solid rgba(255,255,255,0.05); font-style:italic; font-size:0.9rem;">
                        “Hey babe, thinking about you today.”<br>
                        “I saw something today that reminded me of you.”
                    </div>

                    <p><b>4. Создавайте эффект эксклюзивности</b><br>
                    Иногда можно отправлять небольшие бесплатные подарки (фото или короткий контент). Это работает по принципу взаимности.</p>

                    <p><b>5. Узнавайте фаната</b><br>
                    Чтобы усилить эмоциональную связь, нужно узнавать: чем он занимается, какие у него хобби, где он живёт, есть ли семья. Многие мужчины редко получают столько внимания, поэтому начинают чувствовать эмоциональную привязанность.</p>

                    <p><b>6. Используйте голосовые и видео</b><br>
                    Следующий уровень вовлечения — более личный контент: голосовые сообщения, персональные видео, обращение по имени.</p>

                    <p><b>7. Создавайте иллюзию личных отношений</b><br>
                    Фанат должен думать, что он особенный, контент сделан специально для него, он получает больше внимания, чем другие. Чем сильнее эмоциональная связь — тем больше вероятность трат.</p>

                    <h3 style="color:#fff; margin-top:20px;">Работа с донатами</h3>
                    <p>Иногда можно использовать эмоциональные истории, чтобы вызвать желание помочь. Некоторые фанаты любят чувствовать себя спасителями.</p>
                    <p>После получения помощи важно: поблагодарить, показать эмоции, дать небольшой бонус.</p>

                    <h3 style="color:#fff; margin-top:20px;">Работа с целями и донатами</h3>
                    <p>Можно создавать цели сбора денег (новое бельё, костюм, оборудование, подарок). Лучше подавать это через историю и объяснять, зачем это нужно. Чем больше эмоций и срочности — тем выше вероятность донатов.</p>

                    <h3 style="color:#38bdf8; margin-top:25px; border-top:1px solid rgba(255,255,255,0.1); padding-top:15px;">Главный принцип монетизации</h3>
                    <p>Фанаты платят: за внимание, за эмоции, за ощущение эксклюзивности. Поэтому главная задача — создать эмоциональную связь и поддерживать её.</p>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('quiz')">Далее: Квиз →</button>
        </div>

        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-6">Проверь себя</h3>
            <div id="quiz-container-6"></div>
            <div id="quiz-feedback-6" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
            <button class="btn-complete-lesson" id="btn-complete-lesson-6" disabled onclick="completeLessonFromDetail(6)" style="margin-top:20px; width:100%; opacity:0.5;">Урок пройден</button>
        </div>
    `;
}

// ===== QUIZ 6 DATA =====
const quizData6 = [
    { q: "1. За что в первую очередь платят поклонники?", a: 1, options: ["A) За количество фото", "B) За впечатления и внимание", "C) За подписку"] },
    { q: "2. Какая цель общения с фанатами?", a: 1, options: ["A) Найти друзей", "B) Постепенно подвести к тратам", "C) Просто переписываться"] },
    { q: "3. Что помогает создать эмоциональную привязанность?", a: 0, options: ["A) Неожиданные личные сообщения", "B) Игнорирование", "C) Короткие ответы"] },
    { q: "4. Зачем иногда отправляют бесплатный контент?", a: 1, options: ["A) Чтобы закончить разговор", "B) Чтобы повысить лояльность", "C) Чтобы уменьшить продажи"] },
    { q: "5. Что усиливает ощущение личной связи?", a: 0, options: ["A) Персональные обращения", "B) Автоматические ответы", "C) Игнорирование"] },
    { q: "6. Почему важно узнавать интересы фаната?", a: 1, options: ["A) Чтобы быстрее закончить диалог", "B) Чтобы создать эмоциональную связь", "C) Чтобы запомнить имя"] },
    { q: "7. Что увеличивает вероятность донатов?", a: 1, options: ["A) Нейтральное общение", "B) Эмоциональные истории", "C) Игнорирование фанатов"] }
];

let currentQuizStep6 = 0;
let quizAnswers6 = [];
let currentSelectedOption6 = null;

function renderQuiz6() {
    const container = document.getElementById('quiz-container-6');
    const title = document.getElementById('quiz-title-6');
    if (!container) return;

    if (currentQuizStep6 >= quizData6.length) {
        showQuiz6Results();
        return;
    }

    const item = quizData6[currentQuizStep6];
    if (title) title.textContent = `Вопрос ${currentQuizStep6 + 1} из ${quizData6.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#fff; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-6" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption6 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-6-${oIdx}"
                             onclick="selectQuiz6Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz6Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz6Option = function (idx) {
    currentSelectedOption6 = idx;
    const wrapper = document.getElementById('quiz-options-wrapper-6');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }
    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz6Step = function () {
    if (currentSelectedOption6 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }
    quizAnswers6[currentQuizStep6] = currentSelectedOption6;
    currentSelectedOption6 = null;
    currentQuizStep6++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz6();
};

function showQuiz6Results() {
    const container = document.getElementById('quiz-container-6');
    const feedback = document.getElementById('quiz-feedback-6');
    const lessonBtn = document.getElementById('btn-complete-lesson-6');
    if (!container) return;

    const correctCount = quizAnswers6.filter((a, idx) => a === quizData6[idx].a).length;
    const isPassed = correctCount >= 2;

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isPassed ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData6.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isPassed
            ? 'Поздравляем! Ты успешно прошел квиз по общению и монетизации!'
            : 'Нужно минимум 2 правильных ответа. Попробуй еще раз!'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz6()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isPassed) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Кнопка «Урок пройден» разблокирована.";
            if (lessonBtn) {
                lessonBtn.disabled = false;
                lessonBtn.style.opacity = "1";
                lessonBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#ef4444';
            feedback.textContent = "❌ Тест не пройден. Попробуйте еще раз.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

function resetQuiz6() {
    currentQuizStep6 = 0;
    quizAnswers6 = [];
    currentSelectedOption6 = null;
    const feedback = document.getElementById('quiz-feedback-6');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    const lessonBtn = document.getElementById('btn-complete-lesson-6');
    if (lessonBtn) {
        lessonBtn.disabled = true;
        lessonBtn.style.opacity = "0.5";
        lessonBtn.style.background = "rgba(255,255,255,0.05)";
    }
    renderQuiz6();
}


// ===== LESSON 3 QUIZ LOGIC =====

const quizData3 = [
    { q: "1. Что происходит на первом этапе работы с AI-моделью?", a: 1, options: ["A) Создается сайт", "B) Оживляется модель и создаются первые видео", "C) Запускается реклама"] },
    { q: "2. Зачем использовать тренды из TikTok и Instagram?", a: 0, options: ["A) Чтобы видео лучше продвигались алгоритмами", "B) Чтобы сделать длинные видео", "C) Чтобы уменьшить количество просмотров"] },
    { q: "3. Что такое lip sync?", a: 1, options: ["A) Видео с танцами", "B) Видео где модель синхронизирует губы с аудио", "C) Видео без звука"] },
    { q: "4. Какой сервис используется для генерации альтернативных видео?", a: 1, options: ["A) Midjourney", "B) Kling.ai", "C) Photoshop"] },
    { q: "5. Что нужно сделать после генерации видео?", a: 1, options: ["A) Сразу загрузить в соцсети", "B) Отредактировать видео и добавить музыку", "C) Удалить звук"] },
    { q: "6. Почему нужно удалять метаданные видео?", a: 2, options: ["A) Чтобы уменьшить размер видео", "B) Чтобы видео быстрее рендерилось", "C) Чтобы избежать проблем при публикации"] }
];

let currentQuizStep3 = 0;
let quizAnswers3 = [];
let currentSelectedOption3 = null;

function renderQuiz3() {
    const container = document.getElementById('quiz-container-3');
    const title = document.getElementById('quiz-title-3');
    if (!container) return;

    if (currentQuizStep3 >= quizData3.length) {
        showQuiz3Results();
        return;
    }

    const item = quizData3[currentQuizStep3];
    if (title) title.textContent = `Вопрос ${currentQuizStep3 + 1} из ${quizData3.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#fff; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-3" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption3 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-3-${oIdx}"
                             onclick="selectQuiz3Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz3Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz3Option = function (idx) {
    currentSelectedOption3 = idx;
    const wrapper = document.getElementById('quiz-options-wrapper-3');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }
    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz3Step = function () {
    if (currentSelectedOption3 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }

    quizAnswers3[currentQuizStep3] = currentSelectedOption3;
    currentSelectedOption3 = null;
    currentQuizStep3++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz3();
};

function showQuiz3Results() {
    const container = document.getElementById('quiz-container-3');
    const feedback = document.getElementById('quiz-feedback-3');
    const mainBtn = document.getElementById('btn-complete-lesson-main');

    let correctCount = 0;
    quizData3.forEach((item, idx) => {
        if (quizAnswers3[idx] === item.a) correctCount++;
    });

    const isSuccess = correctCount >= 5; // Pass threshold: 5 out of 6

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isSuccess ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData3.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isSuccess
            ? 'Поздравляем! Ты успешно прошел квиз и готов к выполнению задания.'
            : 'Нужно еще немного повторить материал. Попробуй еще раз!'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz3()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isSuccess) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Кнопка «Урок пройден» разблокирована.";
            if (mainBtn) {
                mainBtn.disabled = false;
                mainBtn.style.opacity = "1";
                mainBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#fca5a5';
            feedback.textContent = "Попробуй еще раз.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

window.resetQuiz3 = function () {
    currentQuizStep3 = 0;
    quizAnswers3 = [];
    currentSelectedOption3 = null;
    const feedback = document.getElementById('quiz-feedback-3');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    renderQuiz3();
};

// ===== CONFIG: LESSON 4 ASSETS =====
// Здесь вы можете заменить 'PresentationX.pdf' на свои прямые ссылки или названия файлов
const LESSON_4_ASSETS = {
    presentations: [
        { title: "Прогрев Instagram за 14 дней", file: "Progrev - Instagram.pdf" },
        { title: "Прогрев Threads за 14 дней", file: "Progrev - Thread.pdf" },
        { title: "Риски, ограничения и ответственность", file: "Важно.pdf" },
        { title: "Какие посты в Threads", file: "Threads подписки.pdf" },
        { title: "Какие посты в Instagram", file: "Instagram подписи.pdf" },
        { title: "Ссылка-прокладка !", file: "Linktree ссылка.pdf" }
    ]
};

function renderLesson4Special(idx, lesson) {
    // Generate presentations list from config
    const presList = LESSON_4_ASSETS.presentations.map(p => `
        <div class="video-item" onclick="openPdfViewer('${p.file}')" style="display:flex; justify-content:space-between; align-items:center;">
            <span>📊 ${p.title}</span>
            <span style="font-size:0.8rem; opacity:0.6;">Открыть ›</span>
        </div>
    `).join('');

    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('video')">🎥 Видео</button>
            <button class="lesson-tab" onclick="switchLessonTab('pres')">📊 Презентации</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-video" class="lesson-tab-content active glass">
            <div class="video-section">
                <div class="video-section-title">СОЗДАНИЕ INSTAGRAM- ПОШАГОВО</div>
                <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 15px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                    <video controls playsinline style="width:100%; height:100%;">
                        <source src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%204-1.mp4" type="video/mp4">
                    </video>
                </div>
            </div>
            <button class="btn-open-lesson" onclick="switchLessonTab('pres')">Далее: Презентации →</button>
        </div>
        
        <div id="lesson-tab-pres" class="lesson-tab-content hidden glass" style="padding: 15px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;">Библиотека презентаций</h3>
            <div class="video-grid" style="grid-template-columns: 1fr;">
                ${presList}
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('notes')">Далее: Конспект →</button>
        </div>
        
        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="4">
                <div style="line-height:1.6; font-size:0.95rem; color:#cbd5e1;">
                    <h2 style="font-size:1.2rem; color:#fff; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom:10px; margin-bottom:20px;">📚 Конспект урока</h2>
                    <p style="color:#38bdf8; font-weight:600;">Создание Instagram, прокси, прогрев Instagram и Threads</p>
                    
                    <h3>1. Создание аккаунта Instagram</h3>
                    <p>На первом этапе создаётся чистый Instagram-аккаунт для AI-модели, который в дальнейшем будет использоваться для публикации контента и получения трафика.</p>
                    <p><b>Важно понимать:</b> не обязательно находиться в США, чтобы создать аккаунт; аккаунт можно вести из любой страны; после создания профиль будет использоваться для контента, продвижения и взаимодействия с аудиторией.</p>
                    <p>После регистрации необходимо подтвердить email и подготовить профиль к дальнейшему прогреву.</p>

                    <h3>2. Настройка прокси (смена IP на США)</h3>
                    <p>Для безопасной работы аккаунта используется прокси, который позволяет изменить IP-адрес и страну подключения. Это помогает снизить риск блокировок, имитировать нужную геолокацию и стабильно работать с аккаунтом.</p>
                    
                    <div style="background:rgba(255,255,255,0.03); border-radius:12px; padding:15px; margin:15px 0; border:1px solid rgba(255,255,255,0.05);">
                        <p><b>Настройка на iPhone:</b> Настройки → Wi-Fi → ⓘ → HTTP-прокси → Вручную → Ввести данные (Сервер, Порт, Логин, Пароль).</p>
                        <p><b>Настройка на Android:</b> Настройки → Wi-Fi → Изменить сеть → Прокси → Вручную → Ввести данные.</p>
                    </div>

                    <p><b>Проверка качества прокси:</b> Сайт <a href="https://scamalytics.com/ip" target="_blank" style="color:#38bdf8;">scamalytics.com/ip</a>. Желательно 0–1 зелёных квадрата, максимум 2.</p>
                    
                    <p><b>Сервисы из чата:</b> 
                        <br>Telegram: @Buba_Top_Robot, @zangovpn_bot
                        <br>Приложения: VPN Proxy Master, VPN Super
                        <br>Прокси: ProxyLine, Proxy Family, Proxy IPV4
                    </p>

                    <h3>3. Прогрев Instagram аккаунта (14 дней)</h3>
                    <p>Основной принцип: аккаунт должен выглядеть как обычный пользователь.</p>
                    <ul>
                        <li><b>День 1–2:</b> Подтверждаем почту, смотрим Reels/ленту 20-30 мин. Без постов/сторис/ссылок.</li>
                        <li><b>День 3–4:</b> Добавляем лайки, 2-4 подписки.</li>
                        <li><b>День 5:</b> Оформление профиля (аватар, имя, bio), первый нейтральный пост.</li>
                        <li><b>День 6–7:</b> Ещё один пост, лёгкая активность.</li>
                        <li><b>День 8–9:</b> Первые 1-2 Stories (фото, текст). Без ссылок.</li>
                        <li><b>День 10–12:</b> Первый Reels в день (тренды, lip sync).</li>
                        <li><b>День 13–14:</b> Reels каждый день, сторис регулярно, посты через день.</li>
                    </ul>

                    <h3>4. Прогрев Threads (7 дней)</h3>
                    <ul>
                        <li><b>День 1:</b> Читаем ленту, ставим лайки.</li>
                        <li><b>День 2:</b> Первый пост (короткая мысль). Без ссылок/хештегов.</li>
                        <li><b>День 3:</b> 1 пост, комментарии, ответы.</li>
                        <li><b>День 4-5:</b> Формируется ритм, 1-2 поста в день, вовлечение.</li>
                        <li><b>День 6-7:</b> Аккаунт закрепляется как активный автор.</li>
                    </ul>

                    <h3>5. Важные ограничения</h3>
                    <p style="color:#fca5a5;">Запрещено: обнажённый контент, 18+, сексуализированные образы. Используйте безопасный контент: танцы, обычные видео, полностью одетая модель.</p>

                    <h3>6. Типы постов (Threads & Instagram)</h3>
                    <p><b>Threads:</b> Стартовые (нейтральные), На характер (мысли), Вовлекающие (вопросы), Флиртующие (аккуратно), С дистанцией (уверенность).</p>
                    <p><b>Instagram:</b> Стартовые, Имиджевые, Вовлекающие (лайки/комменты), С флиртом, С дистанцией.</p>

                    <h3>8. Ссылка-прокладка (Link-in-bio)</h3>
                    <p>Используется для защиты основных ссылок и сбора трафика. Должна быть нейтральной, без прямых продаж и триггерных слов.</p>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('quiz')">Далее: Квиз →</button>
        </div>
        
        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-4">Проверь себя</h3>
            <div id="quiz-container-4">
                <!-- Quiz questions will be rendered here -->
            </div>
            <div id="quiz-feedback-4" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
            <button class="btn-complete-lesson" id="btn-complete-lesson-main" disabled onclick="completeLessonFromDetail(4)" style="margin-top:20px; width:100%; opacity:0.5;">Урок пройден</button>
        </div>`;
}

const quizData4 = [
    { q: "1. Зачем нужен прогрев Instagram-аккаунта?", a: 1, options: ["A) Чтобы изменить пароль", "B) Чтобы алгоритмы считали аккаунт живым", "C) Чтобы увеличить память телефона"] },
    { q: "2. Что нельзя делать в первый день после регистрации?", a: 1, options: ["A) Смотреть ленту", "B) Публиковать посты", "C) Смотреть Reels"] },
    { q: "3. Какое правило важно соблюдать при работе с новым аккаунтом?", a: 1, options: ["A) Использовать несколько устройств", "B) Один аккаунт — одно устройство", "C) Часто менять IP"] },
    { q: "4. Сколько Reels рекомендуется публиковать в начале?", a: 0, options: ["A) 1 в день", "B) 5 в день", "C) 10 в день"] },
    { q: "5. Когда лучше добавлять ссылку в bio?", a: 1, options: ["A) Сразу после регистрации", "B) Через 21 день", "C) Через 2 часа"] },
    { q: "6. Какой первый нейтральный пост лучше выложить?", a: 1, options: ["A) Фото с рекламой", "B) Красивое пейзажное фото или нейтральное селфи", "C) Фото с 18+ контентом"] },
    { q: "7. Что помогает Threads расти быстрее в начале?", a: 0, options: ["A) Комментарии и ответы другим пользователям", "B) Массовая рассылка спама", "C) Отсутствие постов"] },
    { q: "8. Какой лимит постов в Reels рекомендуется на 10-12 день?", a: 0, options: ["A) 1 Reels в день", "B) 10 Reels в день", "C) 0 Reels в день"] },
    { q: "9. Почему нельзя публиковать 18+ контент в Instagram/Threads?", a: 1, options: ["A) Это слишком дорого", "B) Это приведет к блокировке аккаунта", "C) Это не интересно алгоритмам"] },
    { q: "10. Какая главная цель всей стратегии?", a: 1, options: ["A) Создать много аккаунтов", "B) Построить доверие алгоритмов и рост аккаунта", "C) Уменьшить количество контента"] }
];

let currentQuizStep4 = 0;
let quizAnswers4 = [];
let currentSelectedOption4 = null;

function renderQuiz4() {
    const container = document.getElementById("quiz-container-4");
    const title = document.getElementById("quiz-title-4");
    if (!container) return;

    if (currentQuizStep4 >= quizData4.length) {
        showQuiz4Results();
        return;
    }

    const item = quizData4[currentQuizStep4];
    if (title) title.textContent = `Вопрос ${currentQuizStep4 + 1} из ${quizData4.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#fff; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-4" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption4 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? "selected" : ""}" 
                             id="quiz-opt-4-${oIdx}"
                             onclick="selectQuiz4Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join("")}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz4Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz4Option = function (idx) {
    currentSelectedOption4 = idx;
    const wrapper = document.getElementById("quiz-options-wrapper-4");
    if (wrapper) {
        const options = wrapper.querySelectorAll(".quiz-option");
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add("selected");
                opt.style.background = "#ffffff";
                opt.style.color = "#000000";
                opt.style.borderColor = "#ffffff";
            } else {
                opt.classList.remove("selected");
                opt.style.background = "rgba(255,255,255,0.03)";
                opt.style.color = "#cbd5e1";
                opt.style.borderColor = "rgba(255,255,255,0.1)";
            }
        });
    }
    tg.HapticFeedback?.impactOccurred("medium");
}

window.nextQuiz4Step = function () {
    if (currentSelectedOption4 === null) {
        tg.HapticFeedback?.notificationOccurred("warning");
        return;
    }
    quizAnswers4[currentQuizStep4] = currentSelectedOption4;
    currentSelectedOption4 = null;
    currentQuizStep4++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz4();
};

function showQuiz4Results() {
    const container = document.getElementById("quiz-container-4");
    const feedback = document.getElementById("quiz-feedback-4");
    const lessonBtn = document.getElementById("btn-complete-lesson-main");
    if (!container) return;

    const correctCount = quizAnswers4.filter((a, idx) => a === quizData4[idx].a).length;
    const isPassed = correctCount >= 8;

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isPassed ? "🎉" : "❌"}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData4.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isPassed
            ? "Поздравляем! Ты успешно прошел квиз по прогреву!"
            : "Нужно минимум 8 правильных ответов. Попробуй еще раз!"}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz4()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isPassed) {
            feedback.style.background = "rgba(34, 197, 94, 0.1)";
            feedback.style.color = "#22c55e";
            feedback.textContent = "✅ Квиз пройден! Теперь ты готов к следующему этапу.";
            if (lessonBtn) {
                lessonBtn.disabled = false;
                lessonBtn.style.opacity = "1";
                lessonBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred("success");
        } else {
            feedback.style.background = "rgba(239, 68, 68, 0.1)";
            feedback.style.color = "#ef4444";
            feedback.textContent = "❌ Тест не пройден. Попробуйте еще раз.";
            tg.HapticFeedback?.notificationOccurred("error");
        }
    }
}

function resetQuiz4() {
    currentQuizStep4 = 0;
    quizAnswers4 = [];
    currentSelectedOption4 = null;
    const feedback = document.getElementById("quiz-feedback-4");
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    const lessonBtn = document.getElementById("btn-complete-lesson-main");
    if (lessonBtn) {
        lessonBtn.disabled = true;
        lessonBtn.style.opacity = "0.5";
        lessonBtn.style.background = "rgba(255,255,255,0.05)";
    }
    renderQuiz4();
}


// ===== CONFIG: LESSON 7 ASSETS =====
function renderLesson7Special(idx, lesson) {
    const materials = [
        { title: "Презентация Fanvue", file: "Fanvue1.pdf" } // <--- ЗАМЕНИ Fanvue.pdf НА СВОЕ ИМЯ ФАЙЛА
    ];

    const presList = materials.map(m => `
        <div class="video-item" onclick="openPdfViewer('${m.file}')" style="display:flex; justify-content:space-between; align-items:center;">
            <span>📊 ${m.title}</span>
            <span style="font-size:0.8rem; opacity:0.6;">Открыть ›</span>
        </div>
    `).join('');

    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('video')">🎥 Видео</button>
            <button class="lesson-tab" onclick="switchLessonTab('pres')">📊 Презентация</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-video" class="lesson-tab-content active glass">
            <div class="video-section">
                <div class="video-section-title">FANVUE | Действия после верификации</div>
                <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 15px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                    <video id="lesson-video-7" controls playsinline style="width:100%; height:100%;">
                        <source src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%207-1.mp4" type="video/mp4">
                    </video>
                </div>
            </div>
            <button class="btn-open-lesson" onclick="switchLessonTab('pres')">Далее: Презентация →</button>
        </div>

        <div id="lesson-tab-pres" class="lesson-tab-content hidden glass" style="padding: 15px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;">Материалы урока</h3>
            <div class="video-grid" style="grid-template-columns: 1fr;">
                ${presList}
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('notes')">Далее: Конспект →</button>
        </div>
        
        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="7">
                <h2 style="margin-top:0; color:#0ea5e9;">FANVUE: Глубокая аналитика и монетизация</h2>
                <p>Fanvue — это современная площадка, которая активно внедряет AI-инструменты для помощи авторам. Понимание всех технических нюансов работы после верификации — ключ к высокому доходу.</p>
                
                <h3 style="color:#c9d1d9;">1. Категории аудитории</h3>
                <p><b>Subscribers (Платные):</b> Ваша основная база. Делятся на тех, у кого включено автопродление (самые ценные), и тех, кто его отключил (Non-renewing). С последними нужно активно работать, предлагая бонусы за продление.</p>
                <p><b>Followers (Бесплатные):</b> Потенциальные покупатели. Им можно отправлять массовые сообщения с платным контентом (PPV), чтобы конвертировать их в платных подписчиков.</p>
                
                <h3 style="color:#c9d1d9;">2. Функционал площадки</h3>
                <ul>
                    <li><b>The Vault (Хранилище):</b> Место для хранения всего вашего контента. Организуйте его по папкам (сеты, видео, эксклюзив), чтобы быстро находить нужные файлы для переписки.</li>
                    <li><b>Mass Messages:</b> Инструмент для рассылки по всей базе или по конкретным спискам. Идеально для анонса новых сетов или скидок.</li>
                    <li><b>AI Tools:</b> Fanvue предоставляет инструменты для аналитики чатов и помощи в генерации текстов, что позволяет экономить время.</li>
                </ul>

                <h3 style="color:#c9d1d9;">3. Стратегия контента</h3>
                <p>Используйте <b>Bundles (Пакеты)</b> для продажи нескольких фото или видео со скидкой. Это повышает средний чек. Регулярно обновляйте <b>Story</b>, чтобы оставаться в поле зрения подписчиков и создавать эффект реальности происходящего.</p>

                <h3 style="color:#c9d1d9;">4. Безопасность и настройки</h3>
                <p>Не забывайте про <b>Geo-blocking</b>: вы можете закрыть доступ к профилю для конкретных стран или регионов. Также Fanvue обеспечивает защиту ваших документов и персональных данных на высшем уровне в индустрии.</p>
                
                <div style="background:rgba(56,189,248,0.1); border:1px solid rgba(56,189,248,0.2); padding:15px; border-radius:10px; margin-top:20px;">
                    <p style="margin:0; color:#38bdf8; font-size:0.9rem;"><b>Совет анкеты:</b> Никогда не игнорируйте вкладку «Expired». Эти люди уже платили вам один раз, вернуть их гораздо дешевле и проще, чем найти новых подписчиков. Используйте рассылку со скидкой 50% на первый месяц для этой категории.</p>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('quiz')">Далее: Квиз →</button>
        </div>

        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-7">Проверь себя</h3>
            <div id="quiz-container-7"></div>
            <div id="quiz-feedback-7" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
            <button class="btn-complete-lesson" id="btn-complete-lesson-7" disabled onclick="completeLessonFromDetail(7)" style="margin-top:20px; width:100%; opacity:0.5;">Урок пройден</button>
        </div>
    `;
}

// ===== QUIZ 7 DATA =====
const quizData7 = [
    { q: "1. Кто такие Subscribers?", a: 1, options: ["A) Люди, которые только смотрят профиль", "B) Платные подписчики", "C) Люди без аккаунта"] },
    { q: "2. Кто такие Followers?", a: 1, options: ["A) Люди, которые платят за подписку", "B) Люди, которые просто подписались, но не платят", "C) VIP клиенты"] },
    { q: "3. Что означает статус Non-renewing?", a: 1, options: ["A) Подписка автоматически продлевается", "B) Подписчик отключил автопродление", "C) Пользователь только зарегистрировался"] },
    { q: "4. Кто считается самой стабильной аудиторией?", a: 1, options: ["A) Followers", "B) Auto-renewing подписчики", "C) Free trial пользователи"] },
    { q: "5. Что можно сделать с пользователями, у которых закончилась подписка?", a: 1, options: ["A) Игнорировать их", "B) Попробовать вернуть с помощью сообщений или скидок", "C) Удалить их из списка"] }
];

let currentQuizStep7 = 0;
let quizAnswers7 = [];
let currentSelectedOption7 = null;

function renderQuiz7() {
    const container = document.getElementById('quiz-container-7');
    const title = document.getElementById('quiz-title-7');
    if (!container) return;

    if (currentQuizStep7 >= quizData7.length) {
        showQuiz7Results();
        return;
    }

    const item = quizData7[currentQuizStep7];
    if (title) title.textContent = `Вопрос ${currentQuizStep7 + 1} из ${quizData7.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#fff; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-7" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption7 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-7-${oIdx}"
                             onclick="selectQuiz7Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz7Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz7Option = function (idx) {
    currentSelectedOption7 = idx;
    const wrapper = document.getElementById('quiz-options-wrapper-7');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }
    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz7Step = function () {
    if (currentSelectedOption7 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }
    quizAnswers7[currentQuizStep7] = currentSelectedOption7;
    currentSelectedOption7 = null;
    currentQuizStep7++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz7();
};


function showQuiz7Results() {
    const container = document.getElementById('quiz-container-7');
    const feedback = document.getElementById('quiz-feedback-7');
    const lessonBtn = document.getElementById('btn-complete-lesson-7');
    if (!container) return;

    const correctCount = quizAnswers7.filter((a, idx) => a === quizData7[idx].a).length;
    const isPassed = correctCount >= 4;

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isPassed ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData7.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isPassed ? 'Поздравляем! Ты успешно прошел квиз!' : 'Нужно минимум 4 правильных ответа. Попробуй еще раз!'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz7()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isPassed) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Кнопка «Урок пройден» разблокирована.";
            if (lessonBtn) {
                lessonBtn.disabled = false;
                lessonBtn.style.opacity = "1";
                lessonBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#ef4444';
            feedback.textContent = "❌ Тест не пройден. Попробуйте еще раз.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

function resetQuiz7() {
    currentQuizStep7 = 0;
    quizAnswers7 = [];
    currentSelectedOption7 = null;
    const feedback = document.getElementById('quiz-feedback-7');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    const lessonBtn = document.getElementById('btn-complete-lesson-7');
    if (lessonBtn) {
        lessonBtn.disabled = true;
        lessonBtn.style.opacity = "0.5";
        lessonBtn.style.background = "rgba(255,255,255,0.05)";
    }
    renderQuiz7();
}

// Helper function to render Lesson 8 specific content (Presentation format)
function renderLesson8Special(idx, lesson) {
    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('pres')">📊 Презентация</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-pres" class="lesson-tab-content active glass" style="padding: 15px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;">Масштабирование</h3>
            <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 30px 20px; text-align: center; margin-bottom: 20px;">
                <div style="font-size: 40px; margin-bottom: 15px;">📊</div>
                <h3 style="margin: 0 0 10px 0; color: #fff; font-size: 1.1rem;">Материалы урока</h3>
                <p style="margin: 0 0 20px 0; color: #94a3b8; font-size: 0.9rem; line-height: 1.4;">
                    Инструкция по построению системы и делегированию задач.
                </p>
                <button class="btn-course-start" onclick="openPdfViewer('Масштабирование.pdf')" style="width: auto; padding: 12px 25px;">
                    👁️ Открыть презентацию
                </button>
            </div>
            <button class="btn-open-lesson" onclick="switchLessonTab('notes')">Далее: Конспект →</button>
        </div>

        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="8">
                <div style="line-height:1.6; font-size:0.95rem; color:#cbd5e1;">
                    <h2 style="font-size:1.2rem; color:#fff; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom:10px; margin-bottom:20px;">📒 Конспект урока</h2>
                    <p style="color:#38bdf8; font-weight:600;">Масштабирование и делегирование</p>
                    <p>Когда ваша система начинает приносить стабильный доход, наступает время масштабирования. Это означает переход от личной работы к управлению командой и процессами.</p>
                    
                    <h3 style="color:#fff; margin-top:20px;">Основные этапы роста:</h3>
                    <ul style="padding-left:18px; line-height:1.7;">
                        <li><strong>Делегирование чатов:</strong> Наем профессиональных чатеров для общения с фанатами 24/7.</li>
                        <li><strong>Контент-менеджмент:</strong> Передача задач по подготовке и публикации постов помощникам.</li>
                        <li><strong>Аналитика трафика:</strong> Глубокий анализ источников и оптимизация воронки продаж.</li>
                        <li><strong>Платная реклама:</strong> Использование рекламных бюджетов для взрывного роста охватов.</li>
                    </ul>
                    
                    <p style="margin-top:15px;">Главная цель — освободить ваше время для стратегического планирования, сохранив при этом высокое качество взаимодействия с аудиторией.</p>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('quiz')">Далее: Квиз →</button>
        </div>

        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-8">Проверь себя</h3>
            <div id="quiz-container-8"></div>
            <div id="quiz-feedback-8" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
            <button class="btn-complete-lesson" id="btn-complete-lesson-8" disabled onclick="completeLessonFromDetail(8)" style="margin-top:20px; width:100%; opacity:0.5;">Урок пройден</button>
        </div>
    `;
}

const quizData8 = [
    { q: "1. Когда стоит начинать масштабирование?", a: 0, options: ["A) При стабильном доходе и отлаженных процессах", "B) Сразу после создания модели", "C) Когда закончились идеи для контента"] },
    { q: "2. Какая роль у 'чатера' в команде?", a: 1, options: ["A) Редактирование фотографий", "B) Общение с фанатами и продажи", "C) Настройка рекламных кабинетов"] },
    { q: "3. Что является главной целью делегирования?", a: 2, options: ["A) Увеличение количества выходных", "B) Сокращение расходов", "C) Освобождение времени владельца для роста бизнеса"] },
    { q: "4. Какой инструмент помогает ускорить рост охватов при масштабировании?", a: 0, options: ["A) Платная реклама", "B) Удаление старых постов", "C) Смена имени пользователя"] }
];

let currentQuizStep8 = 0;
let quizAnswers8 = [];
let currentSelectedOption8 = null;

function renderQuiz8() {
    const container = document.getElementById('quiz-container-8');
    const title = document.getElementById('quiz-title-8');
    if (!container) return;

    if (currentQuizStep8 >= quizData8.length) {
        showQuiz8Results();
        return;
    }

    const item = quizData8[currentQuizStep8];
    if (title) title.textContent = `Вопрос ${currentQuizStep8 + 1} из ${quizData8.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#fff; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-8" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption8 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-8-${oIdx}"
                             onclick="selectQuiz8Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz8Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz8Option = function (idx) {
    currentSelectedOption8 = idx;
    const wrapper = document.getElementById('quiz-options-wrapper-8');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }
    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz8Step = function () {
    if (currentSelectedOption8 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }
    quizAnswers8[currentQuizStep8] = currentSelectedOption8;
    currentSelectedOption8 = null;
    currentQuizStep8++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz8();
};

function showQuiz8Results() {
    const container = document.getElementById('quiz-container-8');
    const feedback = document.getElementById('quiz-feedback-8');
    const lessonBtn = document.getElementById('btn-complete-lesson-8');
    if (!container) return;

    const correctCount = quizAnswers8.filter((a, idx) => a === quizData8[idx].a).length;
    const isPassed = correctCount >= 2;

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isPassed ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData8.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isPassed ? 'Поздравляем! Ты успешно прошел квиз!' : 'Нужно минимум 2 правильных ответа. Попробуй еще раз!'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz8()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isPassed) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Кнопка «Урок пройден» разблокирована.";
            if (lessonBtn) {
                lessonBtn.disabled = false;
                lessonBtn.style.opacity = "1";
                lessonBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#ef4444';
            feedback.textContent = "❌ Тест не пройден. Попробуйте еще раз.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

function resetQuiz8() {
    currentQuizStep8 = 0;
    quizAnswers8 = [];
    currentSelectedOption8 = null;
    const feedback = document.getElementById('quiz-feedback-8');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    const lessonBtn = document.getElementById('btn-complete-lesson-8');
    if (lessonBtn) {
        lessonBtn.disabled = true;
        lessonBtn.style.opacity = "0.5";
        lessonBtn.style.background = "rgba(255,255,255,0.05)";
    }
    renderQuiz8();
}

// ===== CONFIG: LESSON 9 ASSETS =====
const LESSON_9_ASSETS = {
    presentations: [
        { title: "Affiliate-System 1", file: "Affiliate-System 1.pdf" },
        { title: "Affiliate-System 2", file: "Affiliate-System 2.pdf" },
        { title: "Affiliate-System 3", file: "Affiliate-System 3.pdf" },
        { title: "Affiliate-System 4", file: "Affiliate-System 4.pdf" },
        { title: "Final Start", file: "Final start.pdf" }
    ]
};

// Helper function to render Lesson 9 specific content (Full: Pres, Notes, Quiz)
function renderLesson9Special(idx, lesson) {
    const presList = LESSON_9_ASSETS.presentations.map(p => `
        <div class="video-item" onclick="openPdfViewer('${p.file}')" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
            <span>📊 ${p.title}</span>
            <span style="font-size:0.8rem; opacity:0.6;">Открыть ›</span>
        </div>
    `).join('');

    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('pres')">📊 Презентация</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-pres" class="lesson-tab-content active glass" style="padding: 15px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;">Материалы урока</h3>
            <div class="video-grid" style="grid-template-columns: 1fr;">
                ${presList}
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('notes')">Далее: Конспект →</button>
        </div>

        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="9">
                <h2 style="margin-top:0; color:#0ea5e9;">Создание и развитие AI-блогера</h2>
                <p>AI-блогер — это виртуальный персонаж, который ведёт страницу в социальных сетях как обычный блогер. Он публикует контент, взаимодействует с аудиторией и постепенно собирает подписчиков.</p>
                <p>Главная цель создания такого аккаунта — сформировать аудиторию и вызвать доверие у людей. Когда у страницы появляются охваты и подписчики, её можно монетизировать.</p>
                
                <h3 style="color:#c9d1d9;">Цель профиля</h3>
                <p>Основная задача страницы — создать ощущение настоящего блогера с определённым стилем жизни и атмосферой. Профиль должен выглядеть реалистично, иметь понятную тему, регулярно публиковать контент и вызывать интерес у аудитории.</p>
                
                <h3 style="color:#c9d1d9;">Оформление профиля</h3>
                <p>Чтобы аккаунт выглядел качественно, важно правильно оформить профиль (Аватар, Имя пользователя, Bio).</p>
                
                <h3 style="color:#c9d1d9;">Темы AI-блогеров</h3>
                <p>AI-персонажа можно создать практически под любую тему (медитация, психология, мода, искусство, путешествия, мотивация, бизнес). Главное правило — контент должен соответствовать образу блогера.</p>
                
                <h3 style="color:#c9d1d9;">Создание контента</h3>
                <p>Контент (фото, видео, тексты) создаётся с помощью нейросетей, что позволяет поддерживать регулярность публикаций.</p>
                
                <h3 style="color:#c9d1d9;">Рост аудитории и монетизация</h3>
                <p>Основные способы монетизации: реклама брендов, рекламные интеграции, партнёрские продукты, продажа собственных продуктов.</p>
                
                <h3 style="color:#c9d1d9;">Сообщество и развитие</h3>
                <p>Работа внутри сообщества ускоряет развитие и позволяет быстрее находить эффективные стратегии.</p>
                
                <h3 style="color:#c9d1d9;">Главная идея</h3>
                <p>Создание AI-блогеров — это система, где виртуальные персонажи становятся медиа-аккаунтами, привлекают аудиторию и приносят доход.</p>
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('quiz')">Далее: Квиз →</button>
        </div>

        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-9">Проверь себя</h3>
            <div id="quiz-container-9"></div>
            <div id="quiz-feedback-9" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
            <button class="btn-complete-lesson" id="btn-complete-lesson-9" disabled onclick="completeLessonFromDetail(9)" style="margin-top:20px; width:100%; opacity:0.5;">Урок пройден</button>
        </div>
    `;
}

// ===== QUIZ 9 DATA =====
const quizData9 = [
    { q: "1. Что такое AI-блогер?", a: 1, options: ["A) Человек, который работает программистом", "B) Виртуальный персонаж, ведущий блог", "C) Робот для создания сайтов"] },
    { q: "2. Какая главная цель страницы AI-блогера?", a: 0, options: ["A) Собирать аудиторию и вызывать доверие", "B) Публиковать случайные фотографии", "C) Проверять работу нейросетей"] },
    { q: "3. Что должно быть на аватаре профиля?", a: 0, options: ["A) Реалистичный портрет персонажа", "B) Любая картинка из интернета", "C) Логотип бренда"] },
    { q: "4. Каким должно быть имя пользователя?", a: 2, options: ["A) Очень длинным", "B) Случайным набором букв", "C) Коротким и запоминающимся"] },
    { q: "5. Что обязательно должно быть в Bio?", a: 1, options: ["A) Список хештегов", "B) Описание блогера и ссылка", "C) Только эмодзи"] },
    { q: "6. Какой контент можно создавать для AI-блогера?", a: 2, options: ["A) Только фотографии", "B) Только тексты", "C) Фото, видео и тексты"] },
    { q: "7. Что помогает аккаунту расти?", a: 0, options: ["A) Регулярный контент", "B) Отсутствие публикаций", "C) Случайные посты"] },
    { q: "8. Когда появляется возможность заработка?", a: 1, options: ["A) После первой публикации", "B) Когда появляется аудитория", "C) Через несколько лет"] },
    { q: "9. Как можно монетизировать блог?", a: 0, options: ["A) Через рекламу и интеграции", "B) Только через лайки", "C) Только через комментарии"] },
    { q: "10. Почему полезно работать внутри сообщества?", a: 0, options: ["A) Для обмена опытом", "B) Только для общения", "C) Для хранения файлов"] }
];

let currentQuizStep9 = 0;
let quizAnswers9 = [];
let currentSelectedOption9 = null;

function renderQuiz9() {
    const container = document.getElementById('quiz-container-9');
    const title = document.getElementById('quiz-title-9');
    if (!container) return;

    if (currentQuizStep9 >= quizData9.length) {
        showQuiz9Results();
        return;
    }

    const item = quizData9[currentQuizStep9];
    if (title) title.textContent = `Вопрос ${currentQuizStep9 + 1} из ${quizData9.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#fff; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-9" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption9 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-9-${oIdx}"
                             onclick="selectQuiz9Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                             <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz9Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz9Option = function (idx) {
    currentSelectedOption9 = idx;
    const wrapper = document.getElementById('quiz-options-wrapper-9');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }
    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz9Step = function () {
    if (currentSelectedOption9 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }
    quizAnswers9[currentQuizStep9] = currentSelectedOption9;
    currentSelectedOption9 = null;
    currentQuizStep9++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz9();
};

function showQuiz9Results() {
    const container = document.getElementById('quiz-container-9');
    const feedback = document.getElementById('quiz-feedback-9');
    const lessonBtn = document.getElementById('btn-complete-lesson-9');
    if (!container) return;

    const correctCount = quizAnswers9.filter((a, idx) => a === quizData9[idx].a).length;
    const isPassed = correctCount >= 8;

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isPassed ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData9.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isPassed
            ? 'Поздравляем! Ты успешно прошел квиз и изучил тему AI-блогеров!'
            : 'Нужно минимум 8 правильных ответов. Попробуй еще раз!'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz9()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isPassed) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Кнопка «Урок пройден» разблокирована.";
            if (lessonBtn) {
                lessonBtn.disabled = false;
                lessonBtn.style.opacity = "1";
                lessonBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#ef4444';
            feedback.textContent = "❌ Тест не пройден. Попробуйте еще раз.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

function resetQuiz9() {
    currentQuizStep9 = 0;
    quizAnswers9 = [];
    currentSelectedOption9 = null;
    const feedback = document.getElementById('quiz-feedback-9');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    const lessonBtn = document.getElementById('btn-complete-lesson-9');
    if (lessonBtn) {
        lessonBtn.disabled = true;
        lessonBtn.style.opacity = "0.5";
        lessonBtn.style.background = "rgba(255,255,255,0.05)";
    }
    renderQuiz9();
}



// ===== LESSON 10 SPECIAL LOGIC =====
function renderLesson10Special(idx, lesson) {
    return `
        <div class="lesson-tabs">
            <button class="lesson-tab active" onclick="switchLessonTab('video')">🎥 Видео</button>
            <button class="lesson-tab" onclick="switchLessonTab('notes')">📝 Конспект</button>
            <button class="lesson-tab" onclick="switchLessonTab('quiz')">❓ Квиз</button>
        </div>
        
        <div id="lesson-tab-video" class="lesson-tab-content active glass">
            <div class="video-player-container" style="aspect-ratio: 16/9; background: #000; border-radius: 12px; margin-bottom: 20px; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                <video id="lesson-video-main" controls playsinline src="https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%2010-1.mp4" style="width:100%; height:100%; object-fit: cover;">
                    Ваш браузер не поддерживает видео.
                </video>
            </div>

            <div class="video-section">
                <div class="video-section-title">Основы генерации</div>
                <div class="video-grid">
                    <div class="video-item" style="grid-column: span 2;" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%2010-1.mp4')">
                        <span class="video-item-icon">🎬</span>
                        <span class="video-item-title">GenTomato</span>
                    </div>
                </div>
                <p style="color: #94a3b8; font-size: 0.85rem; margin-top: 12px; line-height: 1.5; padding: 0 8px;">
                    В видео мы разберем gentomato и базовую логику работы с 18+ нейронками.
                </p>
            </div>

            <div class="video-section">
                <div class="video-section-title">Инструмент XMODE</div>
                <div class="video-grid">
                    <div class="video-item" style="grid-column: span 2;" onclick="playLessonVideo('https://pub-d38d77916ee1492ca4ee55002e27caca.r2.dev/ai%2010-2.mp4')">
                        <span class="video-item-icon">🎬</span>
                        <span class="video-item-title">XMODE</span>
                    </div>
                </div>
                <p style="color: #94a3b8; font-size: 0.85rem; margin-top: 12px; line-height: 1.5; padding: 0 8px;">
                    XMODE - ещё один инструмент для генерации контента с повышенным градусом.
                </p>
            </div>
            
            <button class="btn-open-lesson" onclick="switchLessonTab('notes')">Далее: Конспект →</button>
        </div>

        <div id="lesson-tab-notes" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <div class="selectable-content" data-section="summary" data-lesson-id="10">
                <div style="line-height:1.6; font-size:0.95rem; color:#cbd5e1;">
                    <h2 style="font-size:1.2rem; color:#fff; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom:10px; margin-bottom:20px;">📒 Конспект урока</h2>
                    <p style="color:#38bdf8; font-weight:600;">Инструменты для создания 18+ контента</p>
                    <p>В данном разделе собрана информация и инструменты, которые используются для создания контента формата 18+ с помощью нейросетей.</p>
                    <p>Это отдельное направление, которое можно изучать дополнительно. Работа с таким контентом требует понимания особенностей формата, платформ и ограничений.</p>
                    <p>В уроках рассматриваются основные инструменты генерации и принципы их использования.</p>
                    
                    <h3 style="color:#fff; margin-top:20px;">Основные нейросети</h3>
                    <p>Для создания контента используются специализированные нейросети.</p>
                    
                    <p><strong>GenTomato</strong></p>
                    <p>Это один из инструментов для генерации изображений и визуального контента. В уроке по GenTomato разбираются: базовая логика работы нейросети, запуск генерации, получение нужных результатов. Этот инструмент позволяет создавать различные варианты визуального контента.</p>
                    
                    <p><strong>Xmode</strong></p>
                    <p>Xmode — ещё одна нейросеть для генерации визуального контента. В уроке разбирается: интерфейс платформы, отличие Xmode от GenTomato, запуск генерации, способы получения более контролируемого результата.</p>
                    <p>Главная задача — научиться создавать визуал без случайных и хаотичных результатов.</p>
                    
                    <p><strong>ZenCreators</strong></p>
                    <p>ZenCreators — это платформа с инструментами для генерации контента с помощью искусственного интеллекта. Она предоставляет различные функции для создания и обработки визуального контента. Для пользователей курса действует специальная скидка.</p>
                    
                    <h3 style="color:#fff; margin-top:20px;">Обновления раздела</h3>
                    <p>Раздел постоянно дополняется новыми уроками. В папке постепенно появляются новые материалы, где разбираются: генерация контента, форматы использования, особенности работы с нейросетями, нюансы создания визуала.</p>
                    <p>Чтобы не пропустить новые материалы, рекомендуется следить за обновлениями в разделе новостей.</p>
                    
                    <h3 style="color:#fff; margin-top:20px;">Принцип работы с инструментами</h3>
                    <p>Работа с такими нейросетями должна быть системной. Важно: изучать интерфейс инструментов, тестировать разные параметры генерации, сравнивать результаты, повторять рабочие форматы.</p>
                    
                    <h3 style="color:#fff; margin-top:20px;">Главная идея</h3>
                    <p>Этот раздел курса посвящён инструментам генерации контента с помощью AI. Изучая различные платформы и методы генерации, можно научиться создавать визуальный контент и понимать особенности работы таких нейросетей.</p>
                </div>
            </div>
            <button class="btn-open-lesson" style="margin-top:20px;" onclick="switchLessonTab('quiz')">Далее: Квиз →</button>
        </div>

        <div id="lesson-tab-quiz" class="lesson-tab-content hidden glass" style="padding: 20px;">
            <h3 style="margin-top:0; color:#c9d1d9; font-size:1.1rem; margin-bottom:15px; font-weight:500;" id="quiz-title-10">Проверь себя</h3>
            <div id="quiz-container-10"></div>
            <div id="quiz-feedback-10" style="margin-top: 15px; font-size: 0.9rem; text-align: center; min-height: 1.2rem; padding:12px; border-radius:10px;"></div>
            <button class="btn-complete-lesson" id="btn-complete-lesson-10" disabled onclick="completeLessonFromDetail(10)" style="margin-top:20px; width:100%; opacity:0.5;">Урок пройден</button>
        </div>
    `;
}

// ===== QUIZ 10 DATA =====
const quizData10 = [
    { q: "1. Для чего создан данный раздел курса?", a: 0, options: ["A) Для изучения инструментов создания контента", "B) Для изучения программирования", "C) Для настройки серверов"] },
    { q: "2. Какой инструмент разбирается в одном из уроков?", a: 1, options: ["A) Photoshop", "B) GenTomato", "C) Blender"] },
    { q: "3. Что рассматривается в уроке по Xmode?", a: 0, options: ["A) Интерфейс и запуск генерации", "B) Создание сайтов", "C) Монтаж видео"] },
    { q: "4. Что помогает получать более стабильные результаты генерации?", a: 2, options: ["A) Случайные настройки", "B) Полное отсутствие параметров", "C) Системный подход к генерации"] },
    { q: "5. Что предоставляет платформа ZenCreators?", a: 0, options: ["A) Инструменты генерации контента", "B) Игровые серверы", "C) Музыкальные редакторы"] },
    { q: "6. Где можно следить за новыми уроками раздела?", a: 0, options: ["A) В разделе новостей", "B) В комментариях", "C) В личных сообщениях"] }
];

let currentQuizStep10 = 0;
let quizAnswers10 = [];
let currentSelectedOption10 = null;

function renderQuiz10() {
    const container = document.getElementById('quiz-container-10');
    const title = document.getElementById('quiz-title-10');
    if (!container) return;

    if (currentQuizStep10 >= quizData10.length) {
        showQuiz10Results();
        return;
    }

    const item = quizData10[currentQuizStep10];
    if (title) title.textContent = `Вопрос ${currentQuizStep10 + 1} из ${quizData10.length}`;

    container.innerHTML = `
        <div class="quiz-step" style="animation: fadeIn 0.3s ease;">
            <p style="color:#fff; font-size:1.1rem; margin-bottom:20px; line-height:1.4; font-weight: 500;">${item.q}</p>
            <div id="quiz-options-wrapper-10" style="display: flex; flex-direction: column; gap: 12px;">
                ${item.options.map((opt, oIdx) => {
        const isSelected = currentSelectedOption10 === oIdx;
        return `
                        <div class="quiz-option ${isSelected ? 'selected' : ''}" 
                             id="quiz-opt-10-${oIdx}"
                             onclick="selectQuiz10Option(${oIdx})"
                             style="display: flex; align-items: center; padding: 18px; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #cbd5e1;">
                            <span style="flex:1; font-size: 1rem;">${opt}</span>
                        </div>
                    `;
    }).join('')}
            </div>
            <button class="btn-open-lesson" style="margin-top:30px; width: 100%; border: none; padding: 16px; border-radius: 12px; font-weight: 500; cursor: pointer;" onclick="nextQuiz10Step()">Ответить →</button>
        </div>
    `;
}

window.selectQuiz10Option = function (idx) {
    currentSelectedOption10 = idx;
    const wrapper = document.getElementById('quiz-options-wrapper-10');
    if (wrapper) {
        const options = wrapper.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === idx) {
                opt.classList.add('selected');
                opt.style.background = '#ffffff';
                opt.style.color = '#000000';
                opt.style.borderColor = '#ffffff';
            } else {
                opt.classList.remove('selected');
                opt.style.background = 'rgba(255,255,255,0.03)';
                opt.style.color = '#cbd5e1';
                opt.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });
    }
    tg.HapticFeedback?.impactOccurred('medium');
}

window.nextQuiz10Step = function () {
    if (currentSelectedOption10 === null) {
        tg.HapticFeedback?.notificationOccurred('warning');
        return;
    }
    quizAnswers10[currentQuizStep10] = currentSelectedOption10;
    currentSelectedOption10 = null;
    currentQuizStep10++;
    tg.HapticFeedback?.selectionChanged();
    renderQuiz10();
};

function showQuiz10Results() {
    const container = document.getElementById('quiz-container-10');
    const feedback = document.getElementById('quiz-feedback-10');
    const lessonBtn = document.getElementById('btn-complete-lesson-10');
    if (!container) return;

    const correctCount = quizAnswers10.filter((a, idx) => a === quizData10[idx].a).length;
    const isPassed = correctCount >= 5;

    container.innerHTML = `
        <div style="text-align:center; padding:10px;">
            <div style="font-size:3rem; margin-bottom:15px;">${isPassed ? '🎉' : '❌'}</div>
            <h3 style="color:#fff; margin-bottom:10px;">Результат: ${correctCount} / ${quizData10.length}</h3>
            <p style="color:#cbd5e1; font-size:0.95rem; margin-bottom:20px;">
                ${isPassed
            ? 'Поздравляем! Ты успешно прошел квиз!'
            : 'Нужно минимум 5 правильных ответов. Попробуй еще раз!'}
            </p>
            <button class="btn-open-lesson" onclick="resetQuiz10()">Попробовать еще раз</button>
        </div>
    `;

    if (feedback) {
        if (isPassed) {
            feedback.style.background = 'rgba(34, 197, 94, 0.1)';
            feedback.style.color = '#22c55e';
            feedback.textContent = "✅ Квиз пройден! Кнопка «Урок пройден» разблокирована.";
            if (lessonBtn) {
                lessonBtn.disabled = false;
                lessonBtn.style.opacity = "1";
                lessonBtn.style.background = "linear-gradient(135deg, #22c55e, #16a34a)";
            }
            tg.HapticFeedback?.notificationOccurred('success');
        } else {
            feedback.style.background = 'rgba(239, 68, 68, 0.1)';
            feedback.style.color = '#ef4444';
            feedback.textContent = "❌ Тест не пройден. Попробуйте еще раз.";
            tg.HapticFeedback?.notificationOccurred('error');
        }
    }
}

function resetQuiz10() {
    currentQuizStep10 = 0;
    quizAnswers10 = [];
    currentSelectedOption10 = null;
    const feedback = document.getElementById('quiz-feedback-10');
    if (feedback) {
        feedback.textContent = "";
        feedback.style.background = "transparent";
    }
    const lessonBtn = document.getElementById('btn-complete-lesson-10');
    if (lessonBtn) {
        lessonBtn.disabled = true;
        lessonBtn.style.opacity = "0.5";
        lessonBtn.style.background = "rgba(255,255,255,0.05)";
    }
    renderQuiz10();
}
// ===== FINAL EXAM DATA =====
const finalExamQuestions = [
    { q: "Что является основной идеей системы AI Model?", a: 1, options: ["A) Разработка мобильных приложений", "B) Создание и развитие AI-блогеров", "C) Продажа доменов", "D) Создание интернет-магазинов"] },
    { q: "Главная цель создания AI-модели?", a: 2, options: ["A) Проверка нейросетей", "B) Создание случайного контента", "C) Сбор аудитории и её монетизация", "D) Создание дизайна профиля"] },
    { q: "Что должно быть на аватаре AI-аккаунта?", a: 0, options: ["A) Реалистичный портрет модели", "B) Логотип бренда", "C) Фото природы", "D) Случайная картинка"] },
    { q: "Для чего используется Bio профиля?", a: 1, options: ["A) Для добавления хештегов", "B) Для объяснения образа и добавления ссылки", "C) Для увеличения лайков", "D) Для размещения рекламы"] },
    { q: "Почему важна регулярность публикаций?", a: 2, options: ["A) Это влияет только на дизайн", "B) Это уменьшает просмотры", "C) Алгоритмы продвигают активные аккаунты", "D) Это нужно только для архива"] },
    { q: "Какой тип контента лучше работает для роста?", a: 3, options: ["A) Только реклама", "B) Контент без темы", "C) Случайные публикации", "D) Последовательный контент в одной теме"] },
    { q: "Что помогает алгоритмам продвигать видео?", a: 0, options: ["A) Высокая вовлечённость аудитории", "B) Отсутствие комментариев", "C) Закрытый профиль", "D) Малое количество просмотров"] },
    { q: "Что стоит сделать, если видео набрало много просмотров?", a: 3, options: ["A) Полностью сменить тему", "B) Удалить ролик", "C) Перестать публиковать", "D) Повторить похожий формат"] },
    { q: "Первый этап масштабирования?", a: 0, options: ["A) Систематизация процессов", "B) Покупка рекламы", "C) Запуск новых моделей", "D) Найм команды"] },
    { q: "Когда можно масштабировать систему?", a: 1, options: ["A) После первого поста", "B) Когда система уже стабильно работает", "C) Когда нет аудитории", "D) Сразу после регистрации"] },
    { q: "Кто такие Followers?", a: 2, options: ["A) Платные подписчики", "B) Администраторы", "C) Люди, которые просто следят за аккаунтом", "D) VIP пользователи"] },
    { q: "Кто такие Subscribers?", a: 1, options: ["A) Люди без аккаунта", "B) Платные подписчики", "C) Боты", "D) Модераторы"] },
    { q: "Что означает статус Non-renewing?", a: 2, options: ["A) Подписка бесплатная", "B) Аккаунт заблокирован", "C) Подписчик отключил автопродление", "D) Подписка закончилась"] },
    { q: "Кто считается VIP пользователем?", a: 3, options: ["A) Новый подписчик", "B) Пользователь без подписки", "C) Администратор", "D) Пользователь, который тратит больше других"] },
    { q: "Что помогает удерживать аудиторию?", a: 1, options: ["A) Игнорирование комментариев", "B) Постоянное взаимодействие", "C) Закрытый профиль", "D) Отсутствие контента"] },
    { q: "Для чего используются необычные образы модели?", a: 2, options: ["A) Чтобы скрыть профиль", "B) Чтобы уменьшить просмотры", "C) Чтобы выделяться среди контента", "D) Чтобы уменьшить активность"] },
    { q: "Почему фото со знаменитостью усиливает рост?", a: 0, options: ["A) Создаёт эффект доверия", "B) Блокирует алгоритмы", "C) Уменьшает охваты", "D) Скрывает профиль"] },
    { q: "Что увеличивает охваты публикаций?", a: 1, options: ["A) Малое количество постов", "B) Высокая активность аудитории", "C) Закрытый аккаунт", "D) Отсутствие комментариев"] },
    { q: "Что помогает увеличить продажи?", a: 2, options: ["A) Удаление комментариев", "B) Игнорирование аудитории", "C) Общение с фанатами", "D) Закрытие профиля"] },
    { q: "Для чего нужны чатеры?", a: 1, options: ["A) Для монтажа видео", "B) Для общения с аудиторией", "C) Для дизайна профиля", "D) Для настройки рекламы"] },
    { q: "Основа стабильного роста аккаунта?", a: 2, options: ["A) Один пост в месяц", "B) Случайный контент", "C) Система и повторяемость действий", "D) Отсутствие стратегии"] },
    { q: "Что нужно анализировать при развитии аккаунта?", a: 3, options: ["A) Только дизайн", "B) Только комментарии", "C) Только количество постов", "D) Охваты и вовлечённость"] },
    { q: "Почему важно повторять успешные форматы?", a: 0, options: ["A) Алгоритмы продолжают продвигать их", "B) Это уменьшает просмотры", "C) Это блокирует аккаунт", "D) Это не влияет на рост"] },
    { q: "Основная ошибка новичков?", a: 2, options: ["A) Регулярные публикации", "B) Анализ статистики", "C) Отсутствие системности", "D) Создание контента"] },
    { q: "Для чего используются нейросети?", a: 0, options: ["A) Для генерации контента", "B) Для создания серверов", "C) Для разработки сайтов", "D) Для программирования игр"] },
    { q: "Какой контент можно создавать с помощью AI?", a: 3, options: ["A) Только фото", "B) Только текст", "C) Только видео", "D) Фото, видео и тексты"] },
    { q: "Что увеличивает шанс вирусного ролика?", a: 0, options: ["A) Эмоции и вовлечённость", "B) Закрытый профиль", "C) Один ролик в месяц", "D) Отсутствие комментариев"] },
    { q: "Что происходит при масштабировании системы?", a: 2, options: ["A) Удаляются аккаунты", "B) Уменьшается контент", "C) Увеличивается количество моделей", "D) Останавливается рост"] },
    { q: "Какая стратегия используется в системе?", a: 3, options: ["A) Работать без стратегии", "B) Сначала масштабировать, потом строить систему", "C) Публиковать случайный контент", "D) Построить систему и затем масштабировать"] },
    { q: "Главная идея AI Model 2.0?", a: 1, options: ["A) Разработка сайтов", "B) Создание системы AI-блогеров и монетизация аудитории", "C) Продажа рекламы", "D) Создание игр"] }
];

// EXAM_LOCK_TIME defined at the top


// ===== EXAM LOGIC FUNCTIONS =====

function shuffleArray(array) {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
}

window.startFinalExam = function() {
    const now = Date.now();
    if (examAttemptsCount >= 2 && !isExamPassed) {
        tg.showAlert("Вы использовали все попытки. Пройдите курс заново.");
        return;
    }
    
    if (examAttemptsCount === 1 && (now - lastExamTimestamp < EXAM_LOCK_TIME)) {
        const remaining = EXAM_LOCK_TIME - (now - lastExamTimestamp);
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        tg.showAlert(`Следующая попытка будет доступна через ${hours}ч.`);
        return;
    }

    examShuffledQuestions = shuffleArray(finalExamQuestions);
    currentExamStep = 0;
    examAnswers = [];
    examSecondsRemaining = 45 * 60;
    examSelectedOptionIdx = null;

    if (examTimerInterval) clearInterval(examTimerInterval);
    examTimerInterval = setInterval(() => {
        examSecondsRemaining--;
        if (examSecondsRemaining <= 0) {
            clearInterval(examTimerInterval);
            examTimerInterval = null;
            renderFinalExamUI();
        } else {
            updateExamTimerUI();
        }
    }, 1000);

    renderFinalExamUI();
    tg.HapticFeedback?.impactOccurred('medium');
};

function updateExamTimerUI() {
    const timerEl = document.getElementById('exam-timer-display');
    if (!timerEl) return;
    const m = Math.floor(examSecondsRemaining / 60);
    const s = examSecondsRemaining % 60;
    timerEl.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
    if (examSecondsRemaining < 60) {
        timerEl.style.color = '#ef4444';
    }
}

function renderFinalExamUI() {
    const container = document.getElementById('lesson-detail-body');
    if (!container) return;

    if (examSecondsRemaining <= 0 && examShuffledQuestions.length > 0 && !isExamPassed) {
        showExamTimeoutUI(container);
        return;
    }

    const now = Date.now();
    if (isExamPassed) {
        if (examTimerInterval) { clearInterval(examTimerInterval); examTimerInterval = null; }
        showExamPassedUI(container);
        return;
    }

    if (examAttemptsCount >= 2) {
        showExamFailedPermanentlyUI(container);
        return;
    }

    if (examAttemptsCount === 1 && (now - lastExamTimestamp < EXAM_LOCK_TIME)) {
        const remaining = EXAM_LOCK_TIME - (now - lastExamTimestamp);
        showExamLockedUI(container, remaining);
        return;
    }

    if (examShuffledQuestions.length === 0) {
        showExamStartUI(container);
    } else if (currentExamStep < examShuffledQuestions.length) {
        showExamQuestionUI(container);
    } else {
        if (examTimerInterval) { clearInterval(examTimerInterval); examTimerInterval = null; }
        processExamResults(container);
    }
}

function showExamTimeoutUI(container) {
    container.innerHTML = `
        <div class="exam-container glass" style="padding: 30px 20px; text-align: center; animation: fadeIn 0.4s ease;">
            <div style="font-size: 4rem; margin-bottom: 20px;">⏰</div>
            <h2 style="color: #ef4444; margin-bottom: 15px;">Время истекло!</h2>
            <p style="color: #94a3b8; line-height: 1.6; margin-bottom: 25px;">
                К сожалению, вы не успели завершить экзамен за отведенные 45 минут. Попытка засчитана как неудачная.
            </p>
            <button class="btn-course-start" onclick="processExamResults(null, true)" style="background: #ef4444; border: none;">Увидеть результат</button>
        </div>
    `;
}

function showExamStartUI(container) {
    container.innerHTML = `
        <div class="exam-container glass" style="padding: 20px; animation: fadeIn 0.4s ease;">
            <div style="text-align: center; margin-bottom: 25px;">
                <div style="font-size: 4rem; margin-bottom: 10px;">🎓</div>
                <h2 style="color: #fff; margin-bottom: 5px;">Итоговый экзамен</h2>
                <p style="color: #0ea5e9; font-weight: 600; font-size: 0.9rem;">ФИНАЛЬНЫЙ ЭТАП КУРСА</p>
            </div>

            <div style="background: rgba(14, 165, 233, 0.1); border-radius: 16px; padding: 20px; margin-bottom: 20px; border: 1px solid rgba(14, 165, 233, 0.2);">
                <h4 style="color: #fff; margin: 0 0 12px 0; font-size: 1rem;">🏆 Что вы получите:</h4>
                <ul style="color: #cbd5e1; font-size: 0.85rem; padding-left: 20px; margin: 0; line-height: 1.6;">
                    <li>Именной сертификат специалиста AI Model 2.0</li>
                    <li>Бонусные очки в профиль системы</li>
                    <li>Статус «Сертифицированный создатель»</li>
                    <li>Допуск к закрытым чатам и инструментам</li>
                </ul>
            </div>

            <div style="background: rgba(251, 191, 36, 0.05); border-radius: 16px; padding: 20px; margin-bottom: 20px; border: 1px solid rgba(251, 191, 36, 0.2);">
                <h4 style="color: #f59e0b; margin: 0 0 12px 0; font-size: 1rem;">⚠️ Важные правила (НО):</h4>
                <ul style="color: #cbd5e1; font-size: 0.85rem; padding-left: 20px; margin: 0; line-height: 1.6;">
                    <li>Вопросы охватывают <b>весь материал</b> курса.</li>
                    <li>Нужно ответить правильно на <b>26 из 30</b> вопросов.</li>
                    <li>Порядок вопросов меняется при каждой попытке.</li>
                    <li>Вы <b>не сможете</b> вернуться назад к предыдущему вопросу.</li>
                </ul>
            </div>

            <div style="background: rgba(239, 68, 68, 0.05); border-radius: 16px; padding: 20px; margin-bottom: 30px; border: 1px solid rgba(239, 68, 68, 0.2);">
                <h4 style="color: #ef4444; margin: 0 0 12px 0; font-size: 1rem;">🚫 Если вы не сдадите:</h4>
                <ul style="color: #cbd5e1; font-size: 0.85rem; padding-left: 20px; margin: 0; line-height: 1.6;">
                    <li><b>1-я попытка</b>: Экзамен блокируется на <b>24 часа</b>.</li>
                    <li><b>2-я попытка</b>: Полный сброс прогресса. Нужно пройти курс заново.</li>
                </ul>
            </div>

            <button class="btn-course-start" onclick="startFinalExam()" style="height: 60px; font-size: 1.1rem; font-weight: 700; letter-spacing: 0.5px;">ПОДТВЕРЖДАЮ И НАЧИНАЮ</button>
        </div>
    `;
}

function showExamQuestionUI(container) {
    const item = examShuffledQuestions[currentExamStep];
    const progress = Math.round((currentExamStep / examShuffledQuestions.length) * 100);
    const m = Math.floor(examSecondsRemaining / 60);
    const s = examSecondsRemaining % 60;

    container.innerHTML = `
        <div class="exam-container glass" style="padding: 20px; animation: slideIn 0.3s ease;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <span style="color: #0ea5e9; font-weight: 600;">Вопрос ${currentExamStep + 1} / ${examShuffledQuestions.length}</span>
                <span id="exam-timer-display" style="font-family: monospace; font-size: 1.1rem; color: #fff; background: rgba(0,0,0,0.3); padding: 4px 10px; border-radius: 8px;">${m}:${s < 10 ? '0' : ''}${s}</span>
            </div>
            
            <div style="height: 4px; background: rgba(255,255,255,0.05); border-radius: 2px; margin-bottom: 25px;">
                <div style="height: 100%; background: #0ea5e9; width: ${progress}%; border-radius: 2px; transition: width 0.3s ease;"></div>
            </div>

            <p style="color: #fff; font-size: 1.2rem; line-height: 1.4; margin-bottom: 25px; font-weight: 500;">${item.q}</p>
            
            <div id="exam-options-container" style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 30px;">
                ${item.options.map((opt, idx) => `
                    <div class="quiz-option ${examSelectedOptionIdx === idx ? 'selected' : ''}" 
                         onclick="selectExamOption(${idx})" 
                         style="padding: 18px; border-radius: 12px; border: 1px solid ${examSelectedOptionIdx === idx ? '#fff' : 'rgba(255,255,255,0.1)'}; background: ${examSelectedOptionIdx === idx ? '#fff' : 'rgba(255,255,255,0.03)'}; color: ${examSelectedOptionIdx === idx ? '#000' : '#cbd5e1'}; cursor: pointer; transition: all 0.2s;">
                        ${opt}
                    </div>
                `).join('')}
            </div>

            <button class="btn-course-start" 
                    id="btn-confirm-exam-answer"
                    onclick="confirmExamAnswer()" 
                    ${examSelectedOptionIdx === null ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}
                    style="height: 55px; font-size: 1rem; font-weight: 700;">
                ОТВЕТИТЬ →
            </button>
        </div>
    `;
}

window.selectExamOption = function(idx) {
    examSelectedOptionIdx = idx;
    const container = document.getElementById('exam-options-container');
    if (!container) return;
    
    const options = container.querySelectorAll('.quiz-option');
    options.forEach((opt, i) => {
        if (i === idx) {
            opt.classList.add('selected');
            opt.style.background = '#fff';
            opt.style.color = '#000';
            opt.style.borderColor = '#fff';
        } else {
            opt.classList.remove('selected');
            opt.style.background = 'rgba(255,255,255,0.03)';
            opt.style.color = '#cbd5e1';
            opt.style.borderColor = 'rgba(255,255,255,0.1)';
        }
    });

    const btn = document.getElementById('btn-confirm-exam-answer');
    if (btn) {
        btn.disabled = false;
        btn.style.opacity = "1";
        btn.style.cursor = "pointer";
    }
    
    tg.HapticFeedback?.impactOccurred('medium');
};

window.confirmExamAnswer = function() {
    if (examSelectedOptionIdx === null) return;
    
    examAnswers.push(examSelectedOptionIdx);
    examSelectedOptionIdx = null; // Сброс для следующего вопроса
    currentExamStep++;
    
    tg.HapticFeedback?.selectionChanged();
    renderFinalExamUI();
};


function processExamResults(container, isTimeout = false) {
    if (examTimerInterval) { clearInterval(examTimerInterval); examTimerInterval = null; }
    
    const finalContainer = container || document.getElementById('lesson-detail-body');
    if (!finalContainer) return;

    let correctCount = 0;
    if (!isTimeout) {
        correctCount = examAnswers.filter((ans, i) => ans === examShuffledQuestions[i].a).length;
    }
    
    const passed = !isTimeout && correctCount >= 26;
    
    examAttemptsCount++;
    lastExamTimestamp = Date.now();
    
    localStorage.setItem('finalExamAttempts', examAttemptsCount.toString());
    localStorage.setItem('lastFinalExamTime', lastExamTimestamp.toString());

    if (passed) {
        isExamPassed = true;
        localStorage.setItem('finalExamPassed', 'true');
        showExamPassedUI(finalContainer, correctCount);
    } else {
        if (examAttemptsCount >= 2) {
            showExamFailedPermanentlyUI(finalContainer, correctCount);
        } else {
            showExamLockedUI(finalContainer, EXAM_LOCK_TIME, correctCount);
        }
    }
}

function showExamPassedUI(container, score = 30) {
    container.innerHTML = `
        <div class="exam-container glass" style="padding: 30px 20px; text-align: center; animation: fadeIn 0.5s ease;">
            <div style="font-size: 5rem; margin-bottom: 20px;">🏆</div>
            <h2 style="color: #22c55e; margin-bottom: 10px;">Поздравляем!</h2>
            <h3 style="color: #fff; margin-bottom: 20px;">Экзамен сдан: ${score} / 30</h3>
            <p style="color: #94a3b8; line-height: 1.6; margin-bottom: 30px;">
                Вы успешно освоили курс AI Model 2.0! Теперь вы являетесь сертифицированным специалистом в области AI-моделей.
            </p>
            <div style="display: flex; flex-direction: column; gap: 12px;">
                <button class="btn-course-start" onclick="openCertificateModal()" style="background: linear-gradient(135deg, #22c55e, #16a34a); border: none;">
                    📜 Получить сертификат
                </button>
                <button class="btn-course-start" onclick="document.querySelector('[data-tab=tab-home]').click(); renderLessons();" style="background: rgba(255,255,255,0.05); color: #fff; border: 1px solid rgba(255,255,255,0.1);">
                    🏠 В главное меню
                </button>
            </div>
        </div>
    `;
    confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#22c55e', '#0ea5e9', '#ffffff']
    });
}

function showExamLockedUI(container, remainingTime, score = 0) {
    const hours = Math.floor(remainingTime / (1000 * 60 * 60));
    const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60));
    
    container.innerHTML = `
        <div class="exam-container glass" style="padding: 30px 20px; text-align: center; animation: fadeIn 0.4s ease;">
            <div style="font-size: 4rem; margin-bottom: 20px;">⏳</div>
            <h2 style="color: #f59e0b; margin-bottom: 15px;">Попытка не засчитана</h2>
            ${score > 0 ? `<h3 style="color: #fff; margin-bottom: 15px;">Результат: ${score} / 30</h3>` : ''}
            <p style="color: #94a3b8; line-height: 1.6; margin-bottom: 25px;">
                К сожалению, вы не набрали нужное количество баллов (минимум 26).<br>
                Следующая (финальная) попытка будет доступна через:
            </p>
            <div style="font-size: 2rem; color: #fff; font-weight: 700; margin-bottom: 30px; letter-spacing: 2px;">
                ${hours}ч ${minutes}м
            </div>
            <button class="btn-course-start" onclick="document.querySelector('[data-tab=tab-home]').click(); renderLessons();" style="background: rgba(255,255,255,0.05); color: #94a3b8; border: 1px solid rgba(255,255,255,0.1);">Вернуться в главное меню</button>
        </div>
    `;
}

function showExamFailedPermanentlyUI(container, score = 0) {
    container.innerHTML = `
        <div class="exam-container glass" style="padding: 30px 20px; text-align: center; animation: fadeIn 0.4s ease;">
            <div style="font-size: 4rem; margin-bottom: 20px;">🚫</div>
            <h2 style="color: #ef4444; margin-bottom: 15px;">Экзамен не сдан</h2>
            ${score > 0 ? `<h3 style="color: #fff; margin-bottom: 15px;">Результат: ${score} / 30</h3>` : ''}
            <p style="color: #94a3b8; line-height: 1.6; margin-bottom: 25px;">
                Вы использовали обе попытки. Для получения сертификата вам необходимо пройти курс заново и закрепить материал.
            </p>
            <button class="btn-course-start" onclick="forceResetCourse()" style="background: #ef4444; border: none;">Пройти курс заново</button>
        </div>
    `;
}

window.forceResetCourse = function() {
    tg.showConfirm("Вы уверены, что хотите сбросить весь прогресс и пройти курс заново?", (ok) => {
        if (ok) {
            localStorage.removeItem(LESSONS_KEY);
            localStorage.removeItem('finalExamAttempts');
            localStorage.removeItem('lastFinalExamTime');
            localStorage.removeItem('finalExamPassed');
            location.reload();
        }
    });
};

window.openCertificateModal = function() {
    const modal = document.createElement('div');
    modal.id = 'cert-modal';
    modal.className = 'modal-overlay active';
    modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(10px);';
    
    modal.innerHTML = `
        <div class="glass" style="width: 90%; max-width: 400px; padding: 30px; border-radius: 24px; border: 1px solid rgba(255,255,255,0.1); position: relative; animation: modalPop 0.3s ease-out;">
            <button onclick="closeCertModal()" style="position:absolute; top:15px; right:15px; background:none; border:none; color:#fff; font-size:1.5rem; cursor:pointer; opacity:0.5;">✕</button>
            <h2 style="color:#fff; margin-bottom:10px; text-align:center;">Данные сертификата</h2>
            <p style="color:#94a3b8; font-size:0.9rem; text-align:center; margin-bottom:25px;">Укажите данные, которые будут вписаны в ваш бумажный и электронный сертификат.</p>
            
            <div style="display:flex; flex-direction:column; gap:15px;">
                <input type="text" id="cert-name" placeholder="Имя и Фамилия" style="width:100%; padding:15px; border-radius:12px; border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05); color:#fff; outline:none; transition:border 0.3s;" onfocus="this.style.borderColor='#0ea5e9'" onblur="this.style.borderColor='rgba(255,255,255,0.1)'">
                <input type="email" id="cert-email" placeholder="Email (для отправки)" style="width:100%; padding:15px; border-radius:12px; border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05); color:#fff; outline:none; transition:border 0.3s;" onfocus="this.style.borderColor='#0ea5e9'" onblur="this.style.borderColor='rgba(255,255,255,0.1)'">
                
                <button onclick="sendCertData()" style="width:100%; padding:16px; border-radius:12px; border:none; background:linear-gradient(135deg, #0ea5e9, #2563eb); color:#fff; font-weight:600; margin-top:10px; cursor:pointer;">Отправить заявку</button>
            </div>
            
            <p style="color:#64748b; font-size:0.75rem; text-align:center; margin-top:20px;">
                Мы отправим сертификат на указанный email в течение 24 часов после проверки.
            </p>
        </div>
    `;
    document.body.appendChild(modal);
};

window.closeCertModal = function() {
    const modal = document.getElementById('cert-modal');
    if (modal) modal.remove();
};

window.sendCertData = function() {
    const name = document.getElementById('cert-name').value;
    const email = document.getElementById('cert-email').value;
    
    if (!name || !email || !email.includes('@')) {
        tg.showAlert("Пожалуйста, заполните все поля корректно.");
        return;
    }
    
    tg.showConfirm(`Отправить заявку на имя ${name}?`, (ok) => {
        if (ok) {
            tg.showAlert("Заявка успешно отправлена! Ожидайте сертификат на почту.");
            closeCertModal();
        }
    });
};

function initApp() {
    console.log("Initializing App v17.3...");
    
    // СБРОС ЭКЗАМЕНА ПО ЗАПРОСУ ЮЗЕРА (выполнить один раз)
    if (!localStorage.getItem('user_reset_exam_done_v17_3')) {
        localStorage.removeItem('finalExamAttempts');
        localStorage.removeItem('lastFinalExamTime');
        localStorage.removeItem('finalExamPassed');
        examAttemptsCount = 0;
        lastExamTimestamp = 0;
        isExamPassed = false;
        localStorage.setItem('user_reset_exam_done_v17_3', 'true');
        console.log("Exam state reset for user testing.");
    }

    loadData();
    updateHomeCourseProgress();
}

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});
