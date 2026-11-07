/**
 * Polish names and form cues for the built-in exercises, keyed by
 * `exercise.slug`. English comes straight from the seed in the database.
 * An exercise missing here falls back to its English name and cue.
 */
export const exercisesPl: Record<string, { name: string; cue: string }> = {
  // Chest
  "barbell-bench-press": {
    name: "Wyciskanie sztangi na ławce płaskiej",
    cue: "Łopatki ściągnięte, stopy mocno na podłodze, sztanga do środka klatki.",
  },
  "barbell-incline-bench-press": {
    name: "Wyciskanie sztangi na ławce skośnej",
    cue: "Ławka pod kątem 30–45°, opuszczaj sztangę do górnej części klatki.",
  },
  "dumbbell-bench-press": {
    name: "Wyciskanie hantli na ławce płaskiej",
    cue: "Łokcie ok. 45° od tułowia, wypychaj w górę i lekko do środka.",
  },
  "dumbbell-incline-bench-press": {
    name: "Wyciskanie hantli na ławce skośnej",
    cue: "Nadgarstki nad łokciami, kontroluj rozciągnięcie na dole.",
  },
  "dumbbell-chest-fly": {
    name: "Rozpiętki z hantlami",
    cue: "Łokcie lekko ugięte, rozkładaj ramiona, aż poczujesz rozciągnięcie klatki.",
  },
  "cable-pec-fly": {
    name: "Rozpiętki na wyciągu",
    cue: "Lekki pochył do przodu, ruch jak przy obejmowaniu drzewa, ściśnij dłonie razem.",
  },
  "machine-chest-press": {
    name: "Wyciskanie na maszynie siedząc",
    cue: "Uchwyty na wysokości środka klatki, barki w dół i do tyłu.",
  },
  "machine-pec-fly": {
    name: "Rozpiętki na maszynie (butterfly)",
    cue: "Klatka wypięta, zbliżaj ramiona maszyny bez unoszenia barków.",
  },
  "push-up": {
    name: "Pompki",
    cue: "Ciało w jednej linii, klatka tuż nad podłogą.",
  },
  "parralel-bar-dips": {
    name: "Pompki na poręczach",
    cue: "Lekki pochył do przodu, schodź, aż barki będą na wysokości łokci.",
  },

  // Back
  "barbell-deadlift": {
    name: "Martwy ciąg",
    cue: "Sztanga nad środkiem stopy, mocno napięty brzuch, odpychaj podłogę z prostymi plecami.",
  },
  "barbell-sumo-deadlift": {
    name: "Martwy ciąg sumo",
    cue: "Szeroki rozstaw, kolana na zewnątrz nad palcami, klatka w górę przy wstawaniu.",
  },
  "pull-ups": {
    name: "Podciąganie nachwytem",
    cue: "Zacznij z pełnego zwisu, ciągnij łokcie w dół, aż broda minie drążek.",
  },
  "chin-ups": {
    name: "Podciąganie podchwytem",
    cue: "Dłonie zwrócone do siebie, przyciągaj klatkę do drążka.",
  },
  "machine-pulldown": {
    name: "Ściąganie drążka wyciągu górnego",
    cue: "Lekko odchyl się do tyłu, ściągaj drążek łokciami do górnej części klatki.",
  },
  "barbell-bent-over-row": {
    name: "Wiosłowanie sztangą w opadzie",
    cue: "Pochyl tułów do ok. 45°, przyciągaj sztangę do dolnych żeber.",
  },
  "dumbbell-single-arm-row": {
    name: "Wiosłowanie hantlem jednorącz",
    cue: "Proste plecy, ciągnij hantel w stronę biodra, nie barku.",
  },
  "machine-seated-cable-row": {
    name: "Wiosłowanie na wyciągu dolnym siedząc",
    cue: "Siedź prosto, przyciągaj uchwyt do brzucha i ściągnij łopatki.",
  },
  "machine-chest-supported-t-bar-row": {
    name: "Wiosłowanie T-bar",
    cue: "Klatka na oparciu, prowadź łokcie do tyłu bez szarpania.",
  },
  "inverted-row": {
    name: "Wiosłowanie australijskie",
    cue: "Ciało sztywne jak w desce, przyciągaj klatkę do drążka.",
  },
  "machine-back-extension": {
    name: "Prostowanie tułowia na ławce rzymskiej",
    cue: "Zginaj się w biodrach, zatrzymaj, gdy ciało tworzy prostą linię.",
  },
  "barbell-shrug": {
    name: "Szrugsy ze sztangą",
    cue: "Unoś barki prosto w górę do uszu, zatrzymaj, opuszczaj powoli.",
  },
  "dumbbell-shrug": {
    name: "Szrugsy z hantlami",
    cue: "Ręce wyprostowane, unoś barki prosto w górę bez krążenia.",
  },

  // Shoulders
  "barbell-overhead-press": {
    name: "Wyciskanie żołnierskie",
    cue: "Napnij pośladki, wyciskaj sztangę w linii prostej i wsuń głowę pod nią.",
  },
  "dumbbell-seated-overhead-press": {
    name: "Wyciskanie hantli nad głowę siedząc",
    cue: "Plecy na oparciu, wyciskaj, aż ręce będą proste nad głową.",
  },
  "dumbbell-arnold-press": {
    name: "Wyciskanie Arnolda",
    cue: "Zacznij z dłońmi zwróconymi do siebie, obracaj je na zewnątrz podczas wyciskania.",
  },
  "dumbbell-lateral-raise": {
    name: "Wznosy hantli bokiem",
    cue: "Prowadź łokciami, unoś do wysokości barków, bez bujania.",
  },
  "cable-low-single-arm-lateral-raise": {
    name: "Wznosy bokiem na wyciągu",
    cue: "Linka z dolnego bloczka w poprzek ciała, unoś rękę w bok.",
  },
  "dumbbell-rear-delt-fly": {
    name: "Odwrotne rozpiętki z hantlami",
    cue: "Pochyl się do przodu, rozkładaj ręce szeroko, małe palce prowadzą.",
  },
  "machine-reverse-fly": {
    name: "Odwrotne rozpiętki na maszynie",
    cue: "Klatka na oparciu, prowadź ręce do tyłu bez unoszenia barków.",
  },
  "cable-seated-rope-face-pull": {
    name: "Face pull",
    cue: "Lina na wysokości twarzy, rozciągaj ją w stronę uszu, łokcie wysoko.",
  },

  // Arms
  "barbell-curl": {
    name: "Uginanie ramion ze sztangą",
    cue: "Łokcie przy bokach, bez bujania biodrami.",
  },
  "ez-bar-curl": {
    name: "Uginanie ramion ze sztangą łamaną",
    cue: "Chwyć za wygięte części, uginaj i opuszczaj pod kontrolą.",
  },
  "dumbbell-curl": {
    name: "Uginanie ramion z hantlami",
    cue: "Obracaj dłonie w górę podczas uginania, pełne rozciągnięcie na dole.",
  },
  "dumbbell-hammer-curl": {
    name: "Uginanie młotkowe",
    cue: "Dłonie zwrócone do siebie przez cały ruch.",
  },
  "dumbbell-preacher-curl": {
    name: "Uginanie na modlitewniku",
    cue: "Pacha przylega do oparcia, nie odbijaj się z dołu.",
  },
  "cable-single-arm-bayesian-curl": {
    name: "Uginanie Bayesian na wyciągu",
    cue: "Stań tyłem do wyciągu, ręka za ciałem, uginaj do przodu.",
  },
  "cable-rope-pushdown": {
    name: "Prostowanie ramion na wyciągu z liną",
    cue: "Łokcie przy bokach, rozciągnij linę na dole.",
  },
  "cable-bar-pushdown": {
    name: "Prostowanie ramion na wyciągu z drążkiem",
    cue: "Zablokuj łokcie w miejscu, prostuj ręce do końca.",
  },
  "barbell-skullcrusher": {
    name: "Wyciskanie francuskie leżąc",
    cue: "Ramiona nieruchome, opuszczaj sztangę w stronę czoła.",
  },
  "dumbbell-overhead-tricep-extension": {
    name: "Wyciskanie francuskie hantlem nad głową",
    cue: "Łokcie skierowane w górę, opuszczaj hantel za głowę.",
  },
  "cable-rope-overhead-tricep-extension": {
    name: "Prostowanie ramion nad głową na wyciągu",
    cue: "Stań tyłem do wyciągu, prostuj linę do przodu i w górę.",
  },
  "barbell-close-grip-bench-press": {
    name: "Wyciskanie wąskim chwytem",
    cue: "Dłonie na szerokość barków, łokcie przy tułowiu, sztanga do dolnej części klatki.",
  },
  "bench-dips": {
    name: "Pompki w podporze tyłem",
    cue: "Dłonie na ławce za sobą, schodź, aż łokcie zegną się do 90°.",
  },
  "barbell-wrist-curl": {
    name: "Uginanie nadgarstków",
    cue: "Przedramiona na udach, pozwól sztandze zjechać do palców i zegnij w górę.",
  },
  "dumbbell-farmer-walk": {
    name: "Spacer farmera",
    cue: "Wyprostowana sylwetka, krótkie szybkie kroki, mocno ściskaj uchwyty.",
  },

  // Legs
  "barbell-squat": {
    name: "Przysiad ze sztangą",
    cue: "Napnij brzuch, kolana nad palcami, biodra co najmniej do równoległej.",
  },
  "front-squat": {
    name: "Przysiad przedni",
    cue: "Łokcie wysoko, tułów pionowo, schodź prosto w dół.",
  },
  "machine-hack-squat": {
    name: "Hack przysiad",
    cue: "Plecy płasko na oparciu, schodź nisko bez odrywania bioder.",
  },
  "machine-leg-press": {
    name: "Wypychanie nóg na suwnicy",
    cue: "Schodź, aż kolana zegną się do ok. 90°, nie blokuj ich gwałtownie.",
  },
  "machine-leg-extension": {
    name: "Prostowanie nóg na maszynie",
    cue: "Kolano w osi obrotu maszyny, napnij mięśnie na górze.",
  },
  "dumbbell-bulgarian-split-squat": {
    name: "Przysiad bułgarski",
    cue: "Tylna stopa na ławce, opuszczaj tylne kolano prosto w dół.",
  },
  "dumbbell-goblet-squat": {
    name: "Przysiad goblet",
    cue: "Trzymaj hantel przy klatce, łokcie wewnątrz kolan.",
  },
  "dumbbell-forward-lunge": {
    name: "Wykroki z hantlami",
    cue: "Długi krok, oba kolana do ok. 90°, wracaj, odpychając się piętą przedniej nogi.",
  },
  "dumbbell-step-up": {
    name: "Wejścia na skrzynię",
    cue: "Wypychaj całą przednią stopą, nie odbijaj się tylną nogą.",
  },
  "smith-machine-squat": {
    name: "Przysiad na maszynie Smitha",
    cue: "Stopy lekko przed sztangą, siadaj między pięty.",
  },
  "bodyweight-squat": {
    name: "Przysiad bez obciążenia",
    cue: "Ręce przed sobą dla równowagi, biodra w tył i w dół.",
  },
  "barbell-romanian-deadlift": {
    name: "Martwy ciąg rumuński",
    cue: "Kolana lekko ugięte, wypychaj biodra w tył, aż poczujesz rozciągnięcie dwugłowych.",
  },
  "dumbbell-romanian-deadlift": {
    name: "Martwy ciąg rumuński z hantlami",
    cue: "Hantle blisko nóg, proste plecy, zginaj się w biodrach.",
  },
  "machine-seated-leg-curl": {
    name: "Uginanie nóg siedząc",
    cue: "Lekki pochył do przodu, uginaj w pełnym zakresie i kontroluj powrót.",
  },
  "good-mornings": {
    name: "Skłony ze sztangą (good morning)",
    cue: "Sztanga na górnej części pleców, pochylaj się, aż tułów będzie prawie poziomo.",
  },
  "barbell-hip-thrust": {
    name: "Hip thrust ze sztangą",
    cue: "Górna część pleców na ławce, broda przyciągnięta, dociśnij pośladkami na górze.",
  },
  "machine-hip-thrust": {
    name: "Hip thrust na maszynie",
    cue: "Żebra w dół, wypychaj biodra w górę i zatrzymaj na górze.",
  },
  "cable-pull-through": {
    name: "Przeciąganie linki między nogami",
    cue: "Stań tyłem do wyciągu, zegnij się w biodrach i dynamicznie wypchnij je do przodu.",
  },
  "kettlebell-swing": {
    name: "Swing kettlebell",
    cue: "Zamachnij odważnik w tył, potem wypchnij biodra, ręce luźne.",
  },
  "machine-standing-calf-raises": {
    name: "Wspięcia na palce stojąc",
    cue: "Pełne rozciągnięcie na dole, pauza na palcach na górze.",
  },
  "dumbbell-seated-calf-raise": {
    name: "Wspięcia na palce siedząc",
    cue: "Ciężar na kolanach, powolne powtórzenia w pełnym zakresie.",
  },
  "dumbbell-calf-raise": {
    name: "Wspięcia na palce z hantlami",
    cue: "Stań na stopniu, opuść pięty poniżej niego, wznoś się wysoko.",
  },

  // Core
  crunches: {
    name: "Brzuszki",
    cue: "Przyciągaj żebra do bioder, dolny odcinek pleców przy podłodze.",
  },
  "hanging-knee-raises": {
    name: "Unoszenie kolan w zwisie",
    cue: "Bez bujania, podwijaj miednicę, unosząc kolana.",
  },
  "cable-rope-kneeling-crunch": {
    name: "Allahy na wyciągu",
    cue: "Klęknij, biodra nieruchomo, przyciągaj łokcie do kolan.",
  },

  // Cardio
  "treadmill-run": {
    name: "Bieg na bieżni",
    cue: "Wyprostowana sylwetka, krótkie szybkie kroki lądujące pod biodrami, nie trzymaj się poręczy.",
  },
  "treadmill-incline-walk": {
    name: "Marsz na bieżni pod górę",
    cue: "Ustaw nachylenie, stój prosto i pracuj rękami zamiast się trzymać.",
  },
  "outdoor-run": {
    name: "Bieg na zewnątrz",
    cue: "Zacznij na tyle spokojnie, by móc rozmawiać, barki i dłonie rozluźnione.",
  },
  "stationary-bike": {
    name: "Rower stacjonarny",
    cue: "Siodełko na wysokości bioder, kolano lekko ugięte w dolnym położeniu pedału.",
  },
  "recumbent-bike": {
    name: "Rower poziomy",
    cue: "Plecy przy oparciu, naciskaj całą stopą, kolana prowadź prosto.",
  },
  "outdoor-cycling": {
    name: "Jazda na rowerze",
    cue: "Równa kadencja ok. 80–90 obr./min, zmieniaj biegi zamiast się siłować.",
  },
  "rowing-machine": {
    name: "Ergometr wioślarski",
    cue: "Nogi, potem odchylenie, potem ręce; przy powrocie w odwrotnej kolejności.",
  },
  elliptical: {
    name: "Orbitrek",
    cue: "Wyprostowana sylwetka, naciskaj piętami, ręce pracują uchwytami.",
  },
  "stair-climber": {
    name: "Stepper schodowy",
    cue: "Cała stopa na stopniu, lekki chwyt poręczy, nie opieraj się na nich.",
  },
  "jump-rope": {
    name: "Skakanka",
    cue: "Małe podskoki na przodostopiu, kręć skakanką z nadgarstków.",
  },
  "sled-push": {
    name: "Pchanie sanek",
    cue: "Ręce zablokowane, nisko pochylone ciało, krótkie mocne kroki.",
  },
};
