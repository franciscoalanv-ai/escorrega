// Roteiro das fases. Cada cenário está dentro do anterior, e cada passagem tem um motivo.
export const FASES = [
  { id: "semente", pt: "A Semente", en: "The Seed", fpt: "Saia de dia, volte plantado de noite.", fen: "Leave by day, come back planted at night.", dif: 0,
    mundos: [
      ["fazenda", "No terreiro, de tarde", "In the farmyard, afternoon"], // encolhe: A maçã caída no fim do terreiro cresce até o furo da minhoca virar a porta.
      ["maca", "Dentro da maçã caída", "Inside the fallen apple"], // passaro: Ele bica a maçã atrás da semente, leva a bacia por engano e só percebe lá em cima.
      ["nuvem", "Em cima da chuva", "On top of the rain"], // queda: A nuvem fica pesada, a bacia cai dentro de uma gota e a gota entra no chão pelo buraco das formigas.
      ["formigueiro", "Debaixo da terra", "Under the ground"], // salto: A semente que veio junto brota debaixo da bacia e empurra tudo para fora da terra, já de noite.
      ["milharal", "O mesmo terreiro, anos depois", "The same yard, years later"],
    ],
    pass: ["encolhe", "passaro", "queda", "salto"] },
  { id: "meia", pt: "A Meia que Sumiu", en: "The Missing Sock", fpt: "Descubra para onde vão as meias perdidas.", fen: "Find out where lost socks go.", dif: 1,
    mundos: [
      ["cobertor", "Embaixo do cobertor", "Under the blanket"], // redemoinho: O lençol é puxado para lavar com a pessoa dentro e se torce em espiral até virar o tambor.
      ["lavadora", "Dentro da máquina de lavar", "Inside the washing machine"], // bolha: Uma bolha de sabão escapa da máquina, sai flutuando pela janela e estoura sobre o mar.
      ["ondas", "Mar de água com sabão", "Soapy sea"], // encolhe: A onda empurra a bacia para uma garrafa e ela encolhe até ficar do tamanho do bilhete que a meia mandou.
      ["garrafa", "O bilhete na garrafa", "The note in the bottle"], // espirro: A rolha estoura e o tiro manda a bacia para o endereço do bilhete, um planeta onde ninguém tem par.
      ["meias", "Planeta das meias sozinhas", "Planet of the lonely socks"],
    ],
    pass: ["redemoinho", "bolha", "encolhe", "espirro"] },
  { id: "sono", pt: "Alguém Dormindo", en: "Someone Asleep", fpt: "O gigante que boceja é você.", fen: "The yawning giant is you.", dif: 2,
    mundos: [
      ["cabelo", "No cabelo despenteado", "In the messy hair"], // salto: O último fio da franja enverga com o peso, funciona como trampolim e joga a bacia na bochecha.
      ["pele", "Na bochecha", "On the cheek"], // redemoinho: O gigante boceja e o ar puxado gira a bacia em volta da boca até ela entrar.
      ["garganta", "Dentro do bocejo", "Inside the yawn"], // toboga: Ele engole dormindo e a garganta se torce num tobogã que desce até o estômago.
      ["estomago", "O jantar de ontem", "Last night's dinner"], // encolhe: Uma bactéria confunde a bacia com comida e, quanto mais perto ela chega, menor a pessoa fica.
      ["bacteria", "Uma bactéria acordada", "A bacterium, wide awake"], // bolha: A bactéria não gosta do gosto, embrulha a bacia numa bolha e a solta do outro lado da parede, já no sangue.
      ["arteria", "No caminho do coração", "On the way to the heart"],
    ],
    pass: ["salto", "redemoinho", "toboga", "encolhe", "bolha"] },
  { id: "ampulheta", pt: "O Mar que Secou", en: "The Sea That Dried Up", fpt: "O deserto inteiro cabe numa ampulheta.", fen: "The whole desert fits in an hourglass.", dif: 3,
    mundos: [
      ["mar", "No recife", "In the reef"], // queda: O recife termina num paredão e a bacia passa da beira, caindo devagar até a luz acabar.
      ["abismo", "Onde o recife acaba", "Where the reef ends"], // medusa: Ela agarra a bacia para subir com ela até a luz, mas a luz era a boca aberta da baleia.
      ["baleia", "Dentro da última baleia", "Inside the last whale"], // espirro: A baleia esguicha tão alto que, quando a bacia desce, já passou um milhão de anos e o mar secou.
      ["dunas", "O deserto que era mar", "The desert that was sea"], // toboga: O deserto começa a escorrer para um buraco: ele era só a areia da parte de cima de uma ampulheta.
      ["vidro", "Dentro da ampulheta", "Inside the hourglass"], // vira: Alguém vira a ampulheta, o fundo passa a ser o teto e a bacia cai em cima de um único grão, que é um planeta.
      ["planetoide", "Num grão de areia", "On a grain of sand"],
    ],
    pass: ["queda", "medusa", "espirro", "toboga", "vira"] },
  { id: "ladob", pt: "Lado B", en: "Side B", fpt: "O universo toca no lado B.", fen: "The universe plays on side B.", dif: 4,
    mundos: [
      ["piano", "Nas teclas do piano", "On the piano keys"], // salto: A última tecla afunda, o martelo por baixo arremessa a bacia e a nota que ela faz fica gravada no disco.
      ["vinil", "No sulco do disco", "In the record's groove"], // vira: O lado A acaba, o disco vira com a bacia grudada e o lado B tem os mesmos sulcos, só que feitos de gelo e pedra.
      ["anel", "O anel é outro disco", "The ring is another record"], // cometa: O cometa passa rente ao anel, prende a bacia na cauda e a leva para onde todo cometa vai, que é a estrela.
      ["estrela", "A estrela que ainda toca", "The star still playing"], // redemoinho: A estrela se apaga e afunda girando: o buraco negro é o furo no centro do disco.
      ["buraco", "O furo no meio", "The hole in the middle"],
    ],
    pass: ["salto", "vira", "cometa", "redemoinho"] },
];
