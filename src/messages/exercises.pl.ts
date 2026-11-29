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
  "barbell-decline-bench-press": {
    name: "Wyciskanie sztangi na ławce ujemnej",
    cue: "Nogi zaczepione, opuszczaj sztangę do dolnej części klatki, wypychaj pionowo.",
  },
  "smith-machine-bench-press": {
    name: "Wyciskanie na suwnicy Smitha",
    cue: "Ustaw ławkę tak, by sztanga schodziła na środek klatki, łopatki ściągnięte.",
  },
  "smith-machine-incline-bench-press": {
    name: "Wyciskanie na suwnicy Smitha na ławce skośnej",
    cue: "Ławka 30–45°, sztanga do górnej części klatki, łokcie lekko przy tułowiu.",
  },
  "machine-incline-chest-press": {
    name: "Wyciskanie skośne na maszynie",
    cue: "Uchwyty na wysokości górnej części klatki, wypychaj w górę bez unoszenia barków.",
  },
  "machine-decline-chest-press": {
    name: "Wyciskanie na maszynie w skosie dodatnim w dół",
    cue: "Uchwyty na wysokości dolnej części klatki, wypychaj w dół i do przodu bez unoszenia barków.",
  },
  "dumbbell-decline-bench-press": {
    name: "Wyciskanie hantli na ławce ujemnej",
    cue: "Nogi zablokowane, wypychaj hantle nad dolną częścią klatki.",
  },
  "dumbbell-incline-chest-fly": {
    name: "Rozpiętki z hantlami na ławce skośnej",
    cue: "Ławka ok. 30°, łokcie lekko ugięte, szeroko w dół i ściśnij nad klatką.",
  },
  "dumbbell-squeeze-press": {
    name: "Wyciskanie hantli ściśniętych",
    cue: "Przez cały ruch mocno dociskaj hantle do siebie.",
  },
  "barbell-floor-press": {
    name: "Wyciskanie leżąc na podłodze",
    cue: "Leżąc na podłodze opuszczaj, aż ramiona jej dotkną, pauza i wypchnij.",
  },
  "cable-standing-incline-chest-fly": {
    name: "Rozpiętki na wyciągu od dołu",
    cue: "Wyciągi nisko, prowadź dłonie w górę i do siebie na wysokość brody.",
  },
  "cable-chest-press": {
    name: "Wyciskanie na wyciągu stojąc",
    cue: "Wykrok dla stabilności, wypychaj uchwyty do przodu i do siebie.",
  },
  "dumbbell-pullover": {
    name: "Przenoszenie hantla za głowę",
    cue: "Ręce prawie proste, opuszczaj za głowę do rozciągnięcia, wróć nad klatkę.",
  },
  "decline-push-up": {
    name: "Pompki z nogami na podwyższeniu",
    cue: "Stopy na ławce, ciało w jednej linii, klatka w dół do podłogi.",
  },
  "incline-push-up": {
    name: "Pompki na podwyższeniu",
    cue: "Dłonie na ławce, ciało proste, klatka do krawędzi.",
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
  "machine-assisted-pull-up": {
    name: "Podciąganie z asystą na maszynie",
    cue: "Kolana na podporze, broda nad drążek. Mniejszy ciężar asysty to trudniej.",
  },
  "machine-assisted-chin-up": {
    name: "Podciąganie podchwytem z asystą na maszynie",
    cue: "Podchwyt na szerokość barków, kolana na podporze, klatka do drążka. Mniejszy ciężar asysty to trudniej.",
  },
  "machine-lat-pulldown": {
    name: "Ściąganie na maszynie dźwigniowej",
    cue: "Uda zablokowane pod wałkami, prowadź łokcie w dół do żeber, kontroluj powrót uchwytów.",
  },
  "machine-high-row": {
    name: "Wiosłowanie górne na maszynie",
    cue: "Klatka przy oparciu, ciągnij uchwyty w dół i do tyłu w stronę bioder, ściśnij łopatki.",
  },
  "smith-machine-bent-over-row": {
    name: "Wiosłowanie w opadzie na suwnicy Smitha",
    cue: "Pochyl tułów do około 45°, plecy proste, prowadź sztangę do dolnych żeber.",
  },
  "cable-close-grip-pulldown": {
    name: "Ściąganie drążka wąskim chwytem",
    cue: "Uchwyt V, lekki odchył, ciągnij do górnej części klatki łokciami.",
  },
  "cable-rope-lat-prayer": {
    name: "Ściąganie prostymi rękami na wyciągu",
    cue: "Ręce proste, lekki skłon, prowadź linkę do ud pracą najszerszych.",
  },
  "cable-standing-pullover": {
    name: "Przenoszenie na wyciągu stojąc",
    cue: "Przodem do górnego wyciągu, prosty drążek, lekki skłon, ręce prawie proste, prowadź drążek znad głowy do ud.",
  },
  "machine-neutral-row": {
    name: "Wiosłowanie na maszynie",
    cue: "Klatka przy oparciu, łokcie do tyłu, ściśnij łopatki.",
  },
  "cable-single-arm-neutral-grip-row": {
    name: "Wiosłowanie jednorącz na wyciągu",
    cue: "Sięgnij do przodu po rozciągnięcie, ciągnij uchwyt do biodra.",
  },
  "barbell-pronated-pendlay-row": {
    name: "Wiosłowanie Pendlaya",
    cue: "Tułów równolegle, dynamicznie z podłogi, każde powtórzenie od nowa.",
  },
  "barbell-supinated-row": {
    name: "Wiosłowanie sztangą podchwytem",
    cue: "Podchwyt, skłon do 45°, ciągnij sztangę do pępka.",
  },
  "dumbbell-laying-incline-row": {
    name: "Wiosłowanie hantlami w podporze na ławce",
    cue: "Klatka na ławce skośnej, ciągnij hantle do bioder.",
  },
  "barbell-meadows-row": {
    name: "Wiosłowanie Meadowsa",
    cue: "Stań bokiem do końca sztangi w wykroku, ciągnij ją obok biodra.",
  },
  "barbell-rack-pull": {
    name: "Martwy ciąg z podestów",
    cue: "Sztanga tuż pod kolanami, napnij brzuch i dokończ ruch biodrami.",
  },
  "trap-bar-deadlift": {
    name: "Martwy ciąg ze sztangą heksagonalną",
    cue: "Stań w środku sztangi, klatka w górę, odpychaj podłogę.",
  },
  "machine-seated-shrug": {
    name: "Szrugsy na maszynie",
    cue: "Ręce proste, unoś barki pionowo, sekunda zatrzymania u góry.",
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
  "machine-overhand-overhead-press": {
    name: "Wyciskanie nad głowę na maszynie",
    cue: "Uchwyty na wysokości barków, plecy przy oparciu, prawie do wyprostu.",
  },
  "smith-machine-seated-overhead-press": {
    name: "Wyciskanie nad głowę na suwnicy Smitha",
    cue: "Siedzisko tuż przed sztangą, opuszczaj do brody, wypychaj pionowo.",
  },
  "push-press": {
    name: "Wyciskanie z podrzutem nóg",
    cue: "Krótkie ugięcie kolan, wybij nogami i wyciśnij nad głowę.",
  },
  "dumbbell-front-raise": {
    name: "Unoszenie hantli przodem",
    cue: "Łokcie lekko ugięte, unoś do wysokości oczu, bez odchylania.",
  },
  "cable-rope-front-raise": {
    name: "Unoszenie linki przodem na wyciągu",
    cue: "Tyłem do wyciągu, unoś linkę do wysokości barków pod kontrolą.",
  },
  "barbell-upright-row": {
    name: "Podciąganie sztangi wzdłuż tułowia",
    cue: "Chwyt na szerokość barków, prowadź łokciami do wysokości klatki.",
  },
  "cable-rope-upright-row": {
    name: "Podciąganie linki wzdłuż tułowia",
    cue: "Linka z dolnego wyciągu, łokcie wysoko i szeroko.",
  },
  "machine-standing-lateral-raise": {
    name: "Unoszenie ramion bokiem na maszynie",
    cue: "Wałki na zewnątrz ramion, unoś do wysokości barków, wolno w dół.",
  },
  "cable-high-reverse-fly": {
    name: "Odwrotne rozpiętki na wyciągu",
    cue: "Linki skrzyżowane na wysokości barków, prowadź ręce szeroko do tyłu.",
  },
  "dumbbell-external-rotation": {
    name: "Rotacja zewnętrzna z hantlem",
    cue: "Łokieć zgięty pod kątem 90°, obracaj przedramię w górę bez ruchu ramienia.",
  },
  "cable-external-rotation": {
    name: "Rotacja zewnętrzna na wyciągu",
    cue: "Łokieć przy boku, obracaj uchwyt na zewnątrz od tułowia.",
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
  "cable-rope-hammer-curl": {
    name: "Uginanie młotkowe z linką na wyciągu",
    cue: "Linka na dolnym wyciągu, łokcie przy tułowiu, dłonie zwrócone do siebie.",
  },
  "cable-bar-curl": {
    name: "Uginanie ramion na wyciągu",
    cue: "Prosty drążek na dolnym wyciągu, łokcie nieruchomo, ściśnij u góry.",
  },
  "cable-bilateral-high-cable-curl": {
    name: "Uginanie ramion z górnych wyciągów",
    cue: "Ręce w bok na wysokości barków, uginaj uchwyty w stronę uszu.",
  },
  "machine-bicep-curl": {
    name: "Uginanie ramion na maszynie",
    cue: "Łokcie w osi obrotu maszyny, pełne ugięcie i powolny powrót.",
  },
  "machine-preacher-curl": {
    name: "Uginanie na modlitewniku na maszynie",
    cue: "Ramiona płasko na podpórce, barki nie uciekają do przodu.",
  },
  "ez-bar-preacher-curl": {
    name: "Uginanie sztangi łamanej na modlitewniku",
    cue: "Pachy na podpórce, opuszczaj prawie do wyprostu, bez odbijania.",
  },
  "dumbbell-incline-curl": {
    name: "Uginanie hantli na ławce skośnej",
    cue: "Ławka 45°, ręce zwisają za tułowiem, łokcie nie idą do przodu.",
  },
  "dumbbell-incline-hammer-curl": {
    name: "Uginanie młotkowe na ławce skośnej",
    cue: "Plecy na ławce 45°, uginaj chwytem neutralnym.",
  },
  "dumbbell-concentration-curl": {
    name: "Uginanie w skupieniu",
    cue: "Łokieć oparty o wewnętrzną stronę uda, uginaj i ściśnij.",
  },
  "dumbbell-spider-curl": {
    name: "Uginanie hantli w podporze (spider curl)",
    cue: "Klatka na ławce skośnej, ręce zwisają pionowo, bez bujania.",
  },
  "dumbbell-zottman-curl": {
    name: "Uginanie Zottmana",
    cue: "W górę podchwytem, u góry obróć nachwytem i powoli opuszczaj.",
  },
  "barbell-drag-curl": {
    name: "Uginanie sztangi przy tułowiu (drag curl)",
    cue: "Prowadź sztangę po tułowiu, łokcie wędrują do tyłu.",
  },
  "machine-dips": {
    name: "Pompki na poręczach na maszynie siedząc",
    cue: "Wyprostowana sylwetka, łokcie przy tułowiu, wypychaj uchwyty do pełnego wyprostu.",
  },
  "machine-assisted-parallel-bar-dips": {
    name: "Pompki na poręczach z asystą",
    cue: "Kolana na podporze, tułów pionowo, zejdź do 90°. Mniejszy ciężar asysty to trudniej.",
  },
  "machine-cable-v-bar-push-downs": {
    name: "Prostowanie ramion na wyciągu z uchwytem V",
    cue: "Łokcie przy bokach, wypychaj uchwyt w dół do prostych rąk.",
  },
  "cable-bar-reverse-grip-pushdown": {
    name: "Prostowanie ramion na wyciągu podchwytem",
    cue: "Podchwyt na drążku, łokcie nieruchomo, w dół do wyprostu.",
  },
  "cable-single-arm-pushdown": {
    name: "Prostowanie ramienia jednorącz na wyciągu",
    cue: "Jeden uchwyt, łokieć przy boku, pełny wyprost i kontrolowany powrót.",
  },
  "cable-tricep-kickback": {
    name: "Prostowanie ramienia w opadzie na wyciągu",
    cue: "Skłon, ramię równolegle do podłogi, prostuj uchwyt do tyłu.",
  },
  "dumbbell-tricep-kickback": {
    name: "Prostowanie ramienia z hantlem w opadzie",
    cue: "Ramię przyklejone do boku, prostuj łokieć i ściśnij.",
  },
  "machine-overhead-tricep-extension": {
    name: "Prostowanie ramion na maszynie",
    cue: "Łokcie na podpórce w osi obrotu, pełny wyprost.",
  },
  "dumbbell-skullcrusher": {
    name: "Wyciskanie francuskie hantli leżąc",
    cue: "Chwyt neutralny, opuszczaj hantle obok głowy, ramiona nieruchomo.",
  },
  "ez-bar-overhead-tricep-extension": {
    name: "Wyciskanie francuskie sztangi łamanej nad głową",
    cue: "Łokcie skierowane w górę, sztanga za głowę i wypchnij.",
  },
  "barbell-j-m-press": {
    name: "Wyciskanie JM",
    cue: "Wąski chwyt, sztanga w stronę brody z łokciami do przodu, wypchnij.",
  },
  "dumbbell-tate-press": {
    name: "Wyciskanie Tate'a",
    cue: "Łokcie na zewnątrz, opuszczaj hantle do klatki, prostuj w górę.",
  },
  "diamond-push-ups": {
    name: "Pompki diamentowe",
    cue: "Dłonie razem pod klatką, łokcie blisko żeber.",
  },
  "barbell-wrist-extension": {
    name: "Prostowanie nadgarstków ze sztangą",
    cue: "Nachwyt, przedramiona na udach, unoś knykcie w górę.",
  },
  "dumbbell-wrist-curl": {
    name: "Uginanie nadgarstka z hantlem",
    cue: "Przedramię na udzie, podchwyt, uginaj nadgarstek w pełnym zakresie.",
  },
  "barbell-reverse-curl": {
    name: "Uginanie sztangi nachwytem",
    cue: "Nachwyt, łokcie przy tułowiu, nadgarstki proste.",
  },
  "wrist-roller": {
    name: "Zwijanie linki z obciążeniem",
    cue: "Ręce proste przed sobą, nawijaj ciężar w górę i powoli rozwijaj.",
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
    name: "Wypychanie nóg na suwnicy skośnej 45°",
    cue: "Opuszczaj sanki, aż kolana zegną się do ok. 90°, lędźwie przy oparciu, nie blokuj kolan gwałtownie.",
  },
  "machine-horizontal-leg-press": {
    name: "Wypychanie nóg na suwnicy poziomej",
    cue: "Plecy oparte, odpychaj platformę całą stopą, nie blokuj kolan gwałtownie.",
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
  "machine-pendulum-squat": {
    name: "Przysiad na maszynie wahadłowej",
    cue: "Plecy przy oparciu, głęboko z kolanami do przodu, równo w górę.",
  },
  "machine-belt-squat": {
    name: "Przysiad z pasem",
    cue: "Pas na biodrach, tułów pionowo, głęboki przysiad bez obciążania kręgosłupa.",
  },
  "machine-single-leg-leg-press": {
    name: "Wypychanie nogą na suwnicy jednonóż",
    cue: "Jedna stopa na środku platformy, kontrolowane opuszczanie, biodra przy oparciu.",
  },
  "machine-sissy-squat": {
    name: "Przysiad syzyfowy",
    cue: "Golenie zablokowane, odchyl się i pozwól kolanom iść do przodu.",
  },
  "barbell-pause-box-squat": {
    name: "Przysiad do skrzyni",
    cue: "Usiądź na skrzyni, pauza bez rozluźniania, wstań dynamicznie.",
  },
  "barbell-zercher-squat": {
    name: "Przysiad Zerchera",
    cue: "Sztanga w zgięciach łokci, wyprostowana sylwetka, przysiad między kolana.",
  },
  "barbell-forward-lunge": {
    name: "Wykroki ze sztangą",
    cue: "Sztanga na plecach, krok do przodu, tylne kolano tuż nad podłogą.",
  },
  "dumbbell-reverse-lunge": {
    name: "Wykroki w tył z hantlami",
    cue: "Krok w tył, opuść się pionowo, wstań przez piętę przedniej nogi.",
  },
  "lunge-walking": {
    name: "Wykroki chodzone",
    cue: "Długie kroki, tułów prosto, oba kolana ok. 90°.",
  },
  "smith-machine-split-squat": {
    name: "Przysiad wykroczny na suwnicy Smitha",
    cue: "Wykrok pod sztangą, tylne kolano opuszczaj pionowo.",
  },
  "kettlebell-goblet-squat": {
    name: "Przysiad goblet z kettlem",
    cue: "Kettel trzymany za rączkę przy klatce, siadaj między pięty.",
  },
  "machine-hip-adduction": {
    name: "Przywodzenie nóg na maszynie",
    cue: "Wyprostowana sylwetka, ściśnij poduszki, powoli otwieraj.",
  },
  "cable-standing-hip-adduction": {
    name: "Przywodzenie nogi na wyciągu",
    cue: "Mankiet na kostce, prowadź nogę w poprzek ciała.",
  },
  "machine-hamstring-curl": {
    name: "Uginanie nóg leżąc na maszynie",
    cue: "Biodra dociśnięte do ławki, pięty do pośladków.",
  },
  "machine-standing-hamstring-curl": {
    name: "Uginanie nogi stojąc na maszynie",
    cue: "Biodra prosto, uginaj nogę bez wyginania pleców.",
  },
  "barbell-stiff-leg-deadlifts": {
    name: "Martwy ciąg na prostych nogach",
    cue: "Kolana prawie proste, płaskie plecy, opuszczaj do granicy rozciągnięcia.",
  },
  "smith-machine-romanian-deadlift": {
    name: "Martwy ciąg rumuński na suwnicy Smitha",
    cue: "Sztanga blisko ud, biodra w tył, wyprost do pionu.",
  },
  "dumbbell-single-leg-stiff-leg-deadlift": {
    name: "Martwy ciąg rumuński na jednej nodze",
    cue: "Biodra prosto, wolna noga w tył, gdy tułów pochyla się do przodu.",
  },
  "nordic-hamstring-curl": {
    name: "Uginanie nordyckie",
    cue: "Pięty zablokowane, opuszczaj tułów jak najwolniej, odepchnij się w górę.",
  },
  "glute-ham-raise": {
    name: "Unoszenie tułowia na ławce GHD",
    cue: "Kolana za poduszką, podnoś tułów pracą dwugłowych.",
  },
  "barbell-glute-bridge": {
    name: "Mostek biodrowy ze sztangą",
    cue: "Plecy na podłodze, sztanga na biodrach, wypchnij i ściśnij pośladki.",
  },
  "glute-bridge": {
    name: "Mostek biodrowy",
    cue: "Pięty blisko bioder, wypychaj przez nie i zatrzymaj u góry.",
  },
  "smith-machine-hip-thrust": {
    name: "Hip thrust na suwnicy Smitha",
    cue: "Górna część pleców na ławce, sztanga na biodrach, dokończ pośladkami.",
  },
  "machine-hip-abduction": {
    name: "Odwodzenie nóg na maszynie",
    cue: "Lekki pochył do przodu, rozpychaj poduszki i zatrzymaj.",
  },
  "cable-standing-glute-kickback": {
    name: "Wykop nogi w tył na wyciągu",
    cue: "Mankiet na kostce, lekki skłon, noga w tył bez wyginania pleców.",
  },
  "machine-glute-kickback": {
    name: "Wykop nogi w tył na maszynie",
    cue: "Klatka na oparciu, wypychaj stopę w tył i w górę, ściśnij u góry.",
  },
  "machine-reverse-hyperextension": {
    name: "Odwrotne wyprosty tułowia",
    cue: "Biodra na krawędzi, unoś nogi do linii tułowia pracą pośladków.",
  },
  "machine-seated-calf-raises": {
    name: "Wspięcia na palce siedząc na maszynie",
    cue: "Poduszka na kolanach, pełne rozciągnięcie, pauza u góry.",
  },
  "machine-horizontal-leg-press-calf-raise": {
    name: "Wspięcia na palce na suwnicy",
    cue: "Przodostopie na krawędzi platformy, kolana lekko ugięte, wypychaj palcami.",
  },
  "smith-machine-calf-raise": {
    name: "Wspięcia na palce na suwnicy Smitha",
    cue: "Stań na krążku, pięty poniżej, wspinaj się jak najwyżej.",
  },
  "machine-donkey-calf-raise": {
    name: "Wspięcia na palce w skłonie (donkey)",
    cue: "Skłon w biodrach, nogi prawie proste, pełny zakres w każdym powtórzeniu.",
  },
  "calf-raises": {
    name: "Wspięcia na palce",
    cue: "Na stopniu, powoli pięty w dół, pauza u góry.",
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
  "captains-chair-knee-raise": {
    name: "Unoszenie kolan na poręczach",
    cue: "Plecy przy oparciu, przedramiona na podpórkach, podciągaj kolana do klatki bez bujania.",
  },
  "cable-rope-kneeling-crunch": {
    name: "Allahy na wyciągu",
    cue: "Klęknij, biodra nieruchomo, przyciągaj łokcie do kolan.",
  },
  "hanging-leg-raise": {
    name: "Unoszenie prostych nóg w zwisie",
    cue: "Pełny zwis, nogi proste, unoś do bioder lub wyżej bez bujania.",
  },
  "laying-leg-raises": {
    name: "Unoszenie nóg leżąc",
    cue: "Lędźwie dociśnięte, powoli opuszczaj nogi tuż nad podłogę.",
  },
  "reverse-crunch": {
    name: "Spięcia odwrotne",
    cue: "Unoś biodra z podłogi w stronę żeber, powoli opuszczaj.",
  },
  "bodyweight-situp": {
    name: "Brzuszki pełne",
    cue: "Stopy zablokowane, podnoś się kręg po kręgu.",
  },
  "decline-crunch": {
    name: "Spięcia na ławce skośnej",
    cue: "Nogi zaczepione na ławce ujemnej, przyciągaj żebra do bioder.",
  },
  "machine-crunch": {
    name: "Spięcia brzucha na maszynie",
    cue: "Przyciągaj żebra do bioder, nie ciągnij rękami.",
  },
  "ab-wheel-rollout": {
    name: "Wałek do brzucha (rollout)",
    cue: "Z klęku wyjedź z zaokrąglonymi plecami, wróć pracą brzucha.",
  },
  "russian-twist": {
    name: "Skręty rosyjskie",
    cue: "Odchyl się, klatka w górę, obracaj barki na boki.",
  },
  "cable-wood-chopper": {
    name: "Drwal na wyciągu",
    cue: "Ręce proste, skręt tułowia z góry na dół, obróć tylną stopę.",
  },
  "cable-pallof-press": {
    name: "Pallof press",
    cue: "Bokiem do wyciągu, wypchnij uchwyt i nie daj się obrócić.",
  },
  "dumbbell-side-bend": {
    name: "Skłony boczne z hantlem",
    cue: "Hantel w jednej ręce, skłon tylko w bok, wróć pracą drugiej strony.",
  },
  "mountain-climber": {
    name: "Wspinaczka górska",
    cue: "Dłonie pod barkami, kolana do klatki, biodra nisko.",
  },

  // Full body
  "power-clean": {
    name: "Zarzut siłowy",
    cue: "Sztanga blisko, dynamiczny wyprost bioder, łap na barkach w ćwierćprzysiadzie.",
  },
  "barbell-clean-and-jerk": {
    name: "Podrzut",
    cue: "Zarzut na barki, ugięcie i wybicie, nożyce pod sztangą do wyprostu.",
  },
  "barbell-snatch": {
    name: "Rwanie",
    cue: "Szeroki chwyt, sztanga blisko, pełny wyprost i wejście w przysiad nad głową.",
  },
  "kettlebell-clean-and-press": {
    name: "Zarzut i wyciskanie kettla",
    cue: "Zarzut kettla do pozycji przy barku, potem wyciśnij nad głowę z napiętym brzuchem.",
  },
  "kettlebell-turkish-get-up": {
    name: "Tureckie wstawanie",
    cue: "Wzrok na kettlu, ręka zablokowana nad głową, wstawaj etapami.",
  },
  "box-jump": {
    name: "Wskoki na skrzynię",
    cue: "Zamach rękami, wskocz na skrzynię, miękko wyląduj i zejdź.",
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
  "air-bike": {
    name: "Rower powietrzny",
    cue: "Pchaj i ciągnij uchwyty podczas pedałowania, im szybciej, tym większy opór wiatraka.",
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
  "step-mill": {
    name: "Ruchome schody",
    cue: "Wyprostowana sylwetka, pełne kroki, dłonie tylko lekko na poręczach.",
  },
  "jump-rope": {
    name: "Skakanka",
    cue: "Małe podskoki na przodostopiu, kręć skakanką z nadgarstków.",
  },
  "sled-push": {
    name: "Pchanie sanek",
    cue: "Ręce zablokowane, nisko pochylone ciało, krótkie mocne kroki.",
  },
  "battle-ropes": {
    name: "Liny treningowe",
    cue: "Pozycja atletyczna, szybkie naprzemienne fale z barków.",
  },
};
