import { LaunchContentIdea } from "./launchPlanTypes";

export interface EquipmentPlaybook {
  slug: string;
  categoriaMarketing: string;
  ticketMedioSugerido: number;
  metaSessoesSugerida: number;
  promessaPrincipal: string;
  diferenciaisVenda: string[];
  doresPaciente: string[];
  procedimentoEstrela: string;
  comboSugerido: string;
  bonusAncoragem: string;
  ideiasConteudo: LaunchContentIdea[];
  ganchoEvento: string;
  objecaoPrincipal: string;
  respostaObjecao: string;
}

export const EQUIPMENT_PLAYBOOKS: Record<string, EquipmentPlaybook> = {
  hakon: {
    slug: "hakon",
    categoriaMarketing: "Epilação a Laser 4D Premium",
    ticketMedioSugerido: 320,
    metaSessoesSugerida: 45,
    promessaPrincipal:
      "Epilação a laser com 4 comprimentos de onda e ponteira resfriada a -12°C: conforto superior e segurança real para todos os fototipos de pele.",
    diferenciaisVenda: [
      "4 comprimentos de onda (Rubi, Alexandrite, Diodo e Nd:YAG) em uma única plataforma",
      "Resfriamento de até -12°C para sessões muito mais confortáveis",
      "Protocolos seguros do fototipo I ao VI, inclusive pelos finos e grossos",
    ],
    doresPaciente: [
      "Medo da dor em lasers convencionais",
      "Receio de queimaduras ou manchas em peles morenas e negras",
      "Foliculite recorrente e cansaço da lâmina ou cera",
    ],
    procedimentoEstrela: "Protocolo Epilação 4D Conforto Absoluto (Axilas + Virilha ou Pernas)",
    comboSugerido: "Pacote Liberdade 6 Sessões (2 áreas + área bônus de lançamento)",
    bonusAncoragem: "Avaliação dermatofuncional de fototipo + 1 área pequena cortesia na 1ª sessão",
    ganchoEvento: "Laser Day 4D — Experiência de Epilação com Conforto Superior (-12°C)",
    objecaoPrincipal: "Já fiz laser antes, doeu muito e os pelos voltaram.",
    respostaObjecao:
      "O Hakon combina 4 comprimentos de onda para atingir folículos superficiais e profundos com ponteira a -12°C, reduzindo drasticamente o desconforto e elevando a eficácia.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "O gelo na ponteira: por que o -12°C muda tudo na epilação",
        gancho: "Se você desistiu do laser por causa da dor, precisa ver essa ponteira a -12°C.",
        roteiroCurto:
          "Mostre a ponteira do Hakon resfriando, explique em 20s como o resfriamento protege a pele e convide para conhecer na clínica.",
        cta: "Comente 'LASER' para receber as vagas da lista VIP de lançamento.",
      },
      {
        formato: "Carrossel",
        titulo: "Por que 4 comprimentos de onda entregam mais resultado que 1?",
        gancho: "Nem todo pelo está na mesma profundidade — e nem toda pele reage igual.",
        roteiroCurto:
          "Slide 1: Mito do laser único. Slides 2-4: Rubi, Alexandrite, Diodo e Nd:YAG explicados de forma simples. Slide 5: Segurança para todos os fototipos.",
        cta: "Salve e agende sua avaliação de fototipo pelo link da bio.",
      },
      {
        formato: "Stories",
        titulo: "Enquete: o que mais te incomoda hoje — lâmina, cera ou foliculite?",
        gancho: "Sequência de 4 stories interativos abrindo a lista de espera do Laser Day.",
        roteiroCurto:
          "Story 1: Enquete de dor. Story 2: Bastidores da chegada do Hakon. Story 3: Explicação rápida do conforto. Story 4: Caixa de perguntas + link WhatsApp.",
        cta: "Toque no link e garanta a condição de estreia.",
      },
      {
        formato: "Bastidores",
        titulo: "Unboxing e treinamento da equipe com a nova tecnologia",
        gancho: "Acabou de chegar na clínica a tecnologia mais esperada do ano.",
        roteiroCurto:
          "Vídeo curto da equipe calibrando o equipamento, mostrando cuidado, higiene e preparo técnico antes de abrir a agenda.",
        cta: "A agenda de lançamento abre esta semana — entre na lista VIP.",
      },
    ],
  },

  hegon: {
    slug: "hegon",
    categoriaMarketing: "Resurfacing & Rejuvenescimento Padrão Ouro (CO₂ Fracionado)",
    ticketMedioSugerido: 1800,
    metaSessoesSugerida: 18,
    promessaPrincipal:
      "Laser CO₂ Fracionado padrão ouro: renovação profunda da pele, melhora de cicatrizes e rejuvenescimento visível já a partir de uma única sessão.",
    diferenciaisVenda: [
      "Padrão ouro mundial para resurfacing facial e cicatrizes de acne",
      "Resultados expressivos em uma única sessão com protocolos personalizáveis",
      "Versatilidade nos modos Fracionado, Cirúrgico e Saúde Íntima",
    ],
    doresPaciente: [
      "Cicatrizes de acne e textura irregular que maquiagem não esconde",
      "Rugas finas, manchas solares e perda de viço",
      "Busca por um procedimento de alto impacto sem precisar de cirurgia plástica",
    ],
    procedimentoEstrela: "Protocolo Resurfacing Ouro (Rejuvenescimento Facial + Pescoço)",
    comboSugerido: "Protocolo Renovação Total (CO₂ Fracionado + Drug Delivery + Pós-Laser)",
    bonusAncoragem: "Kit home care calmante pós-procedimento + retorno de acompanhamento em 15 dias",
    ganchoEvento: "Semana Padrão Ouro — Avaliações Exclusivas de CO₂ Fracionado",
    objecaoPrincipal: "Tenho medo do tempo de recuperação do laser CO₂.",
    respostaObjecao:
      "O Hegon permite personalizar densidade e profundidade de acordo com sua rotina, equilibrando downtime controlado e renovação real do colágeno.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Por que o Laser CO₂ continua sendo o padrão ouro da dermatologia?",
        gancho: "Existem dezenas de tratamentos para pele, mas um continua imbatível para renovação profunda.",
        roteiroCurto:
          "Explique de forma clara o que o CO₂ fracionado faz no colágeno, para quem é indicado (rugas, cicatrizes, manchas) e mostre o equipamento Hegon.",
        cta: "Envie 'OURO' no direct para agendar sua avaliação personalizada.",
      },
      {
        formato: "Carrossel",
        titulo: "Dia a dia da pele após o CO₂ Fracionado: o que esperar?",
        gancho: "Transparência total: como fica a pele do dia 1 ao dia 10.",
        roteiroCurto:
          "Quebre o medo do pós-procedimento explicando cada fase da cicatrização e os cuidados que aceleram a recuperação.",
        cta: "Tire suas dúvidas nos comentários ou agende pelo WhatsApp.",
      },
      {
        formato: "Stories",
        titulo: "3 sinais de que sua pele pede renovação profunda, não só cremes",
        gancho: "Textura irregular, poros dilatados e cicatrizes antigas.",
        roteiroCurto:
          "Mostre o equipamento na sala preparada, explique que as vagas do mês de lançamento são limitadas e abra o link de agendamento.",
        cta: "Reserve seu horário de avaliação na semana de estreia.",
      },
      {
        formato: "Bastidores",
        titulo: "Montagem dos protocolos personalizados na tela interativa",
        gancho: "Cada pele recebe um mapa único de energia.",
        roteiroCurto:
          "Mostre a tela do Hegon ajustando parâmetros e reforce o compromisso da clínica com segurança e personalização médica.",
        cta: "Agende sua consulta diagnóstica.",
      },
    ],
  },

  ptolomeu: {
    slug: "ptolomeu",
    categoriaMarketing: "Lifting Não Invasivo & Radiofrequência Microagulhada Robótica",
    ticketMedioSugerido: 1600,
    metaSessoesSugerida: 20,
    promessaPrincipal:
      "Radiofrequência microagulhada robótica: firmeza profunda, definição de contorno facial e estímulo intenso de colágeno sem cirurgia e sem afastamento.",
    diferenciaisVenda: [
      "Atuação precisa de 0,2mm a 7mm para protocolos faciais e corporais",
      "Efeito lifting natural e progressivo com estímulo profundo de colágeno",
      "Sem cirurgia e com retorno rápido à rotina",
    ],
    doresPaciente: [
      "Flacidez facial, perda do contorno da mandíbula e pescoço",
      "Pálpebras caídas e olhar cansado sem querer operar",
      "Flacidez corporal pós-emagrecimento ou pós-gestação",
    ],
    procedimentoEstrela: "Protocolo Lifting Robótico Face & Pescoço",
    comboSugerido: "Jornada Colágeno 3D (3 sessões de Ptolomeu + Bioestimulação associada)",
    bonusAncoragem: "Aplicação na região cervical (pescoço) inclusa no pacote de lançamento",
    ganchoEvento: "Open Day Colágeno & Contorno — Experiência Ptolomeu",
    objecaoPrincipal: "Microagulhamento com radiofrequência dói ou deixa o rosto muito marcado?",
    respostaObjecao:
      "A tecnologia robótica do Ptolomeu entrega a energia direto na camada profunda preservando a superfície, o que traz muito mais conforto e recuperação rápida.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "O efeito 'up' sem cirurgia: como age a radiofrequência microagulhada robótica",
        gancho: "Você sente o rosto 'derretendo' nas fotos, mas não quer pensar em cirurgia?",
        roteiroCurto:
          "Explique em 30s a contração imediata das fibras e a neocolagênese progressiva ao longo dos meses com o Ptolomeu.",
        cta: "Comente 'LIFTING' para receber detalhes da semana de lançamento.",
      },
      {
        formato: "Carrossel",
        titulo: "Face, pescoço e corpo: 5 áreas que o Ptolomeu transforma",
        gancho: "Muito além do rosto: a mesma tecnologia trata flacidez corporal.",
        roteiroCurto:
          "Detalhe contorno mandibular, pálpebras, pescoço, abdômen e interno de coxas com linguagem acessível.",
        cta: "Salve para decidir qual área você quer priorizar.",
      },
      {
        formato: "Stories",
        titulo: "Por que só hidratante não resolve flacidez?",
        gancho: "A flacidez começa em camadas onde nenhum creme chega.",
        roteiroCurto:
          "Mostre a escala de profundidade (até 7mm), apresente o Ptolomeu na clínica e convide para a lista VIP.",
        cta: "Garanta uma das vagas do lançamento pelo WhatsApp.",
      },
      {
        formato: "Bastidores",
        titulo: "Bastidores da preparação de sala para o primeiro dia de Ptolomeu",
        gancho: "Tudo pronto para os primeiros protocolos de lifting não invasivo.",
        roteiroCurto:
          "Mostre cartuchos lacrados, biossegurança e cuidado da equipe.",
        cta: "Fale com nossa recepção para agendar sua avaliação.",
      },
    ],
  },

  aragorn: {
    slug: "aragorn",
    categoriaMarketing: "Fotoepilação Laser de Diodo 808nm",
    ticketMedioSugerido: 280,
    metaSessoesSugerida: 50,
    promessaPrincipal:
      "Laser de Diodo 808nm padrão ouro em fotoepilação: precisão do pelo superficial ao profundo com aplicador resfriado a -12°C.",
    diferenciaisVenda: [
      "Comprimento de onda 808nm — referência em fototermólise seletiva",
      "Resfriamento integrado até -12°C protegendo a epiderme",
      "Sistema automatizado de segurança e alta velocidade de sessão",
    ],
    doresPaciente: [
      "Cansaço da depilação frequente e irritação pós-lâmina",
      "Escurecimento de axilas e virilha por atrito e cera",
      "Falta de tempo para sessões demoradas",
    ],
    procedimentoEstrela: "Protocolo Pele Lisa 808nm (Axilas + Virilha Completa)",
    comboSugerido: "Plano Anual Pele Livre (6 sessões + 2 sessões de manutenção)",
    bonusAncoragem: "Buço ou linha alba cortesia no fechamento do pacote de estreia",
    ganchoEvento: "Laser Week Aragorn — Agenda Especial de Lançamento",
    objecaoPrincipal: "Quantas sessões preciso e posso fazer em áreas sensíveis?",
    respostaObjecao:
      "O Aragorn 808nm com resfriamento a -12°C foi projetado justamente para áreas sensíveis como virilha, axilas e buço, com resultados progressivos já nas primeiras sessões.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Quanto você gasta por ano com cera e lâmina sem resolver o problema?",
        gancho: "Faça essa conta rápida comigo antes de marcar sua próxima depilação.",
        roteiroCurto:
          "Compare o custo e o tempo da cera recorrente com a praticidade de um protocolo duradouro de fotoepilação a Laser de Diodo 808nm.",
        cta: "Chame no WhatsApp e conheça os combos de lançamento.",
      },
      {
        formato: "Carrossel",
        titulo: "Como se preparar para a sua primeira sessão de Laser de Diodo",
        gancho: "5 cuidados simples que potencializam seu resultado desde o dia 1.",
        roteiroCurto:
          "Explique uso de lâmina antes da sessão, hidratação, proteção solar e intervalo ideal entre sessões.",
        cta: "Salve esse guia e agende sua estreia.",
      },
      {
        formato: "Stories",
        titulo: "Mostrando a rapidez e o conforto da sessão ao vivo",
        gancho: "Menos tempo na maca, muito mais conforto.",
        roteiroCurto:
          "Demonstre a ergonomia do aplicador e abra contagem regressiva para as vagas promocionais do Laser Day.",
        cta: "Clique no link para reservar seu horário.",
      },
      {
        formato: "Bastidores",
        titulo: "Segurança em primeiro lugar: chave de controle e calibração do Aragorn",
        gancho: "Tecnologia certificada ANVISA Classe III operando na nossa clínica.",
        roteiroCurto:
          "Destaque o registro ANVISA e o treinamento da equipe para gerar confiança imediata.",
        cta: "Agende com segurança pelo link da bio.",
      },
    ],
  },

  arameus: {
    slug: "arameus",
    categoriaMarketing: "Laser CO₂ Ablativo Multiáreas",
    ticketMedioSugerido: 1750,
    metaSessoesSugerida: 16,
    promessaPrincipal:
      "Laser CO₂ Ablativo 60W com precisão milimétrica para resurfacing, cicatrizes, manchas, cirurgia estética e saúde íntima.",
    diferenciaisVenda: [
      "Vaporização controlada com remodelação profunda do colágeno",
      "Braço articulado de 7 juntas para precisão ergonômica",
      "Versatilidade clínica: dermatologia, estética, ginecologia e pequenas cirurgias",
    ],
    doresPaciente: [
      "Cicatrizes antigas (acne, cirúrgicas ou estrias) que incomodam há anos",
      "Sinais avançados de fotoenvelhecimento e manchas persistentes",
      "Lesões benignas ou desconfortos íntimos que afetam a autoestima",
    ],
    procedimentoEstrela: "Protocolo Renovação Celular CO₂ Arameus",
    comboSugerido: "Protocolo Pele Nova (Resurfacing CO₂ + Acompanhamento Regenerativo)",
    bonusAncoragem: "Avaliação dermatológica detalhada + protocolo calmante imediato pós-sessão",
    ganchoEvento: "Jornada de Renovação da Pele — Vagas Especiais Arameus",
    objecaoPrincipal: "O tratamento ablativo é seguro para o meu tipo de pele?",
    respostaObjecao:
      "Por contar com 3 modos de disparo e controle fino de pulso e área, ajustamos exatamente a intensidade segura para cada indicação clínica.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Cicatrizes de acne e estrias: como o laser CO₂ remodela a pele de dentro para fora",
        gancho: "Se você já tentou vários peelings e a textura não mudou, entenda o porquê.",
        roteiroCurto:
          "Explique a diferença entre renovação superficial e remodelação dérmica do CO₂ ablativo 10.600nm.",
        cta: "Agende sua avaliação para montarmos seu protocolo.",
      },
      {
        formato: "Carrossel",
        titulo: "1 tecnologia, 4 frentes de cuidado: conheça a versatilidade do Arameus",
        gancho: "Rejuvenescimento, cicatrizes, lesões benignas e saúde íntima.",
        roteiroCurto:
          "Apresente de forma elegante e ética as principais indicações clínicas da nova plataforma.",
        cta: "Fale com nossa equipe pelo WhatsApp para saber se é indicado para você.",
      },
      {
        formato: "Stories",
        titulo: "Mitos e verdades sobre o Laser CO₂",
        gancho: "Caixa de perguntas respondendo as 4 maiores dúvidas das pacientes.",
        roteiroCurto:
          "Responda sobre dor (anestésico tópico), tempo de recuperação, época ideal e durabilidade dos resultados.",
        cta: "Garanta sua avaliação na semana de lançamento.",
      },
      {
        formato: "Bastidores",
        titulo: "Apresentando o braço articulado e a precisão do Arameus",
        gancho: "Tecnologia médica de alta precisão agora disponível na nossa clínica.",
        roteiroCurto:
          "Mostre a chegada do equipamento e o preparo da sala cirúrgica/ambulatorial.",
        cta: "Link na bio para entrar na lista prioritária.",
      },
    ],
  },

  "criodermis-2": {
    slug: "criodermis-2",
    categoriaMarketing: "Criolipólise & Remodelação Corporal Não Invasiva",
    ticketMedioSugerido: 550,
    metaSessoesSugerida: 35,
    promessaPrincipal:
      "Criolipólise de alta performance a -5°C: redução real de gordura localizada e melhora da firmeza sem cirurgia e sem tempo de recuperação.",
    diferenciaisVenda: [
      "Apoptose seletiva das células de gordura pelo frio sem danificar tecidos vizinhos",
      "Linha completa de manoplas (incluindo Borda Infinita e Facial) para múltiplas regiões",
      "Atua na gordura localizada, celulite e tonicidade da pele",
    ],
    doresPaciente: [
      "Gordurinha resistente no abdômen, flancos ou culotes mesmo treinando",
      "Medo de lipoaspiração, anestesia e pós-operatório",
      "Desejo de remodelar o contorno corporal antes de viagens ou eventos",
    ],
    procedimentoEstrela: "Protocolo Crio 360° Contorno Corporal",
    comboSugerido: "Combo Transformação (2 áreas simultâneas + pós-crio modelador)",
    bonusAncoragem: "Avaliação corporal com bioimpedância/medidas + 1 sessão pós-crio inclusa",
    ganchoEvento: "Crio Day Exclusivo — Remodelação Sem Cirurgia",
    objecaoPrincipal: "A criolipólise realmente elimina a gordura ou ela volta?",
    respostaObjecao:
      "O resfriamento controlado promove a apoptose definitiva das células de gordura tratadas, eliminadas naturalmente pelo organismo ao longo das semanas seguintes.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Aquela gordura que nem dieta nem academia tiram: como o frio age nela",
        gancho: "Você treina, se cuida, mas o flanco ou a pochete continuam lá?",
        roteiroCurto:
          "Explique de forma visual como a Criodermis 2.0 congela seletivamente os adipócitos sem cortes e sem repouso.",
        cta: "Comente 'CRIO' para receber as datas do nosso Crio Day de lançamento.",
      },
      {
        formato: "Carrossel",
        titulo: "Abdômen, flancos, braços ou facial: qual área você quer tratar?",
        gancho: "Conheça a linha de manoplas (M, G, Flex, Big Place, Duo Place, Facial e Borda Infinita) para cada região.",
        roteiroCurto:
          "Mostre as possibilidades de áreas corporais e firmeza facial com a Criodermis 2.0 e destaque a versatilidade das manoplas destacáveis.",
        cta: "Agende sua avaliação de medidas no lançamento.",
      },
      {
        formato: "Stories",
        titulo: "Contagem regressiva para o 1º Crio Day da clínica",
        gancho: "Apenas 12 vagas com condição especial de estreia.",
        roteiroCurto:
          "Mostre a sala preparada, explique que a sessão dura de 15 a 60 min e a paciente sai direto para a rotina.",
        cta: "Reserve sua vaga direto no WhatsApp.",
      },
      {
        formato: "Bastidores",
        titulo: "Acompanhamento de medidas: como garantimos resultados visíveis",
        gancho: "Aqui você acompanha sua evolução centímetro por centímetro.",
        roteiroCurto:
          "Mostre o protocolo de registro inicial e acompanhamento pós-sessão da clínica.",
        cta: "Clique no link para reservar sua avaliação.",
      },
    ],
  },

  "tessalon-full": {
    slug: "tessalon-full",
    categoriaMarketing: "Plataforma Multiláser 4 em 1 de Alta Performance",
    ticketMedioSugerido: 2200,
    metaSessoesSugerida: 15,
    promessaPrincipal:
      "Quatro lasers de elite em uma única plataforma (Er:YAG, Erbium Glass, Nd:YAG Picosegundo e Thulium): personalização absoluta para pele, manchas, tatuagens e capilar.",
    diferenciaisVenda: [
      "4 tecnologias laser integradas cobrindo quase 100% das demandas dermatológicas",
      "Picosegundo de 390ps para manchas refratárias e remoção de tatuagens com calor mínimo",
      "Thulium + Erbium para melasma, poros, textura e terapias capilares",
    ],
    doresPaciente: [
      "Melasma resistente e manchas solares difíceis de clarear",
      "Tatuagem antiga que deseja remover com segurança",
      "Envelhecimento global da pele e afinamento capilar",
    ],
    procedimentoEstrela: "Protocolo Multiláser Signature (Rejuvenescimento + Clareamento)",
    comboSugerido: "Jornada Pele de Vidro (3 sessões combinando Thulium + Picosegundo)",
    bonusAncoragem: "Mapeamento facial de manchas e textura + protocolo calmante exclusivo",
    ganchoEvento: "Noite de Lançamento VIP — A Chegada da Plataforma 4 Lasers",
    objecaoPrincipal: "Por que fazer numa plataforma multiláser e não num laser comum?",
    respostaObjecao:
      "Porque conseguimos combinar comprimentos de onda na mesma jornada — tratando manchas, poros e colágeno em profundidades diferentes com muito mais precisão.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "4 lasers de alto padrão em uma única máquina: o que isso muda na sua pele",
        gancho: "Chegou na nossa clínica a plataforma que substitui quatro equipamentos de elite.",
        roteiroCurto:
          "Apresente rapidamente os 4 lasers do Tessalon Full traduzidos em resultados: manchas/tatuagem, colágeno, textura e capilar.",
        cta: "Envie 'VIP' para participar da semana inaugural.",
      },
      {
        formato: "Carrossel",
        titulo: "Melasma, poros, cicatrizes ou tatuagem: qual laser trata cada queixa?",
        gancho: "Entenda o mapa da tecnologia multiláser sem termos difíceis.",
        roteiroCurto:
          "Um slide por laser (Picosegundo, Thulium, Erbium Glass, Er:YAG) mostrando a indicação principal.",
        cta: "Salve e agende sua consulta diagnóstica.",
      },
      {
        formato: "Stories",
        titulo: "Enquete: qual dessas 4 queixas você gostaria de resolver primeiro?",
        gancho: "Manchas, textura/rugas, remoção de tatuagem ou queda capilar.",
        roteiroCurto:
          "Use as respostas da enquete para abordar cada pessoa no direct com o protocolo correspondente.",
        cta: "Responda à enquete que nossa equipe chama você.",
      },
      {
        formato: "Bastidores",
        titulo: "Apresentação oficial da plataforma Tessalon Full na clínica",
        gancho: "Um marco no padrão tecnológico do nosso atendimento.",
        roteiroCurto:
          "Vídeo elegante da sala, luz baixa, detalhe dos 3 aplicadores e mensagem da doutora sobre o investimento feito pelas pacientes.",
        cta: "Agende seu horário exclusivo de estreia.",
      },
    ],
  },

  liftendo: {
    slug: "liftendo",
    categoriaMarketing: "Laserlipólise Subdérmica & Lifting Minimamente Invasivo",
    ticketMedioSugerido: 3800,
    metaSessoesSugerida: 10,
    promessaPrincipal:
      "Laserlipólise subdérmica dual (980nm + 1470nm): eliminação de gordura localizada e retração de pele simultâneas, em ambiente ambulatorial e recuperação rápida.",
    diferenciaisVenda: [
      "Duplo comprimento de onda (980nm + 1470nm) para gordura e colágeno ao mesmo tempo",
      "Procedimento ambulatorial sob anestesia tumescente com mínimo trauma",
      "Menos hematomas, menos edema e retorno muito mais rápido que cirurgias tradicionais",
    ],
    doresPaciente: [
      "Papada, perda de definição mandibular e gordura localizada resistente",
      "Flacidez associada à gordura (que a lipo tradicional nem sempre retrai bem)",
      "Falta de disponibilidade para ficar semanas afastada do trabalho",
    ],
    procedimentoEstrela: "Protocolo Contorno Definido (Papada / Terço Inferior ou Abdômen)",
    comboSugerido: "Programa Escultura Subdérmica (Procedimento + Pós-operatório completo)",
    bonusAncoragem: "Consulta de planejamento anatômico + 3 sessões de drenagem/acompanhamento",
    ganchoEvento: "Semana de Avaliações Privativas — Laserlipólise & Lifting",
    objecaoPrincipal: "Precisa de internação hospitalar ou anestesia geral?",
    respostaObjecao:
      "Não. O Liftendo é realizado em ambiente ambulatorial sob anestesia local tumescente, com trauma cirúrgico mínimo e recuperação muito mais rápida.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Papada e contorno do rosto: como eliminar gordura e retrair a pele ao mesmo tempo",
        gancho: "O segredo não é só tirar a gordura — é firmar a pele logo em seguida.",
        roteiroCurto:
          "Explique de forma didática a ação dupla de 980nm (gordura) + 1470nm (colágeno/lifting) do Liftendo.",
        cta: "Agende sua consulta avaliativa pelo link da bio.",
      },
      {
        formato: "Carrossel",
        titulo: "Laserlipólise subdérmica vs. cirurgia tradicional: 5 diferenças práticas",
        gancho: "Recuperação, anestesia, retração de pele e retorno à rotina.",
        roteiroCurto:
          "Compare de forma ética e informativa os diferenciais da tecnologia minimamente invasiva.",
        cta: "Envie para quem pesquisa sobre contorno facial ou corporal.",
      },
      {
        formato: "Stories",
        titulo: "Respondendo dúvidas sobre recuperação da laserlipólise",
        gancho: "Em quantos dias volto ao trabalho? Fica cicatriz?",
        roteiroCurto:
          "Série de stories diretos da profissional transmitindo autoridade médica e segurança.",
        cta: "Toque aqui para falar com nossa concierge no WhatsApp.",
      },
      {
        formato: "Bastidores",
        titulo: "Estrutura e biossegurança da sala para procedimentos minimamente invasivos",
        gancho: "Tecnologia de ponta aliada ao rigor clínico.",
        roteiroCurto:
          "Mostre o equipamento Liftendo, a organização da sala e o cuidado em cada etapa.",
        cta: "Vagas limitadas de avaliação neste mês.",
      },
    ],
  },

  omer: {
    slug: "omer",
    categoriaMarketing: "Despigmentação, Remoção de Tatuagens & Black Peel (Nd:YAG Q-Switched)",
    ticketMedioSugerido: 480,
    metaSessoesSugerida: 30,
    promessaPrincipal:
      "Laser Nd:YAG Q-Switched de 5 nanossegundos: despigmentação precisa de manchas e tatuagens + rejuvenescimento imediato com Black Peel (Carbon).",
    diferenciaisVenda: [
      "Pulsos ultracurtos de 5ns que fragmentam pigmentos sem danificar a pele ao redor",
      "Ponteiras 1064nm, 532nm e 1320nm Carbon (Black Peel) para múltiplos protocolos",
      "Seguro para fototipos I a VI com protocolos salvos na interface Omer Smart®",
    ],
    doresPaciente: [
      "Tatuagem antiga ou micropigmentação de sobrancelha indesejada",
      "Manchas solares, melasma e poros dilatados",
      "Busca por efeito glow imediato antes de eventos (Black Peel)",
    ],
    procedimentoEstrela: "Protocolo Black Peel Glow (1320nm Carbon) & Despigmentação Segura",
    comboSugerido: "Pacote Clareamento & Poros (4 sessões de Ômer + Máscara Revitalizante)",
    bonusAncoragem: "Teste de sensibilidade + avaliação completa de pigmento cortesia",
    ganchoEvento: "Black Peel Day & Despigmentação — Estreia do Ômer",
    objecaoPrincipal: "Remover tatuagem ou tratar manchas com laser deixa cicatriz?",
    respostaObjecao:
      "Os pulsos ultracurtos de 5 nanossegundos do Ômer fragmentam o pigmento por efeito fotoacústico, preservando o tecido saudável ao redor.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "O famoso 'Laser de Carvão' (Black Peel): efeito pele de porcelana sem downtime",
        gancho: "Já viu a máscara preta sendo removida com laser em segundos?",
        roteiroCurto:
          "Mostre o visual satisfatório do Black Peel (1320nm), explique que fecha poros e dá viço imediato e convide para o Black Peel Day.",
        cta: "Comente 'GLOW' para garantir sua vaga de estreia.",
      },
      {
        formato: "Carrossel",
        titulo: "Despigmentação de sobrancelhas e tatuagens: como funciona de verdade",
        gancho: "Arrependimento de tatuagem ou micro antiga tem solução segura.",
        roteiroCurto:
          "Explique a fragmentação em partículas eliminadas pelo sistema linfático e a importância dos intervalos corretos.",
        cta: "Envie foto da área no WhatsApp para uma pré-avaliação.",
      },
      {
        formato: "Stories",
        titulo: "Antes de um evento especial? Conheça o protocolo sem descamação",
        gancho: "Você faz na hora do almoço e sai pronta para brilhar à noite.",
        roteiroCurto:
          "Destaque o Black Peel como porta de entrada de ticket acessível para novas clientes conhecerem a clínica.",
        cta: "Agende sua sessão experiência pelo link.",
      },
      {
        formato: "Bastidores",
        titulo: "Conhecendo as 3 ponteiras do Ômer na prática",
        gancho: "532nm, 1064nm e 1320nm: cada cor de pigmento exige a luz certa.",
        roteiroCurto:
          "Mostre as ponteiras e explique rapidamente por que a tecnologia certa evita manchas rebote.",
        cta: "Agende sua avaliação personalizada.",
      },
    ],
  },

  pisom: {
    slug: "pisom",
    categoriaMarketing: "Laser Fracionado Não Ablativo (Todos os Fototipos)",
    ticketMedioSugerido: 1100,
    metaSessoesSugerida: 24,
    promessaPrincipal:
      "Laser de fibra fracionado não ablativo (1550nm + 1927nm): estímulo intenso de colágeno e uniformização da pele seguro até para peles bronzeadas e todos os fototipos.",
    diferenciaisVenda: [
      "Duplo comprimento de onda (1550nm + 1927nm) sem ablação da superfície",
      "Seguro para fototipos I a VI — inclusive peles bronzeadas o ano inteiro",
      "Modo desordenado que reduz o risco de hiperpigmentação pós-inflamatória",
    ],
    doresPaciente: [
      "Querer fazer laser no verão ou tendo pele morena/negra sem medo de manchar",
      "Linhas finas, melasma e cicatrizes leves sem poder ficar dias em casa",
      "Pele opaca, sem viço e com textura cansada",
    ],
    procedimentoEstrela: "Protocolo Pele Luminosa 365 Dias (Sem Downtime)",
    comboSugerido: "Jornada Colágeno & Uniformidade (3 sessões Pisom + Drug Delivery)",
    bonusAncoragem: "Avaliação de fotodano + máscara calmante antioxidante pós-sessão",
    ganchoEvento: "Semana Pele Radiante — Laser Seguro em Todas as Estações",
    objecaoPrincipal: "Posso fazer laser mesmo morando em cidade quente ou tendo pele morena?",
    respostaObjecao:
      "Sim! O Pisom é não ablativo e conta com modo desordenado, sendo seguro para todos os fototipos de I a VI, inclusive peles bronzeadas.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "O laser que você pode fazer o ano inteiro — sem precisar se esconder em casa",
        gancho: "Quem disse que precisa esperar o inverno para renovar o colágeno?",
        roteiroCurto:
          "Explique a vantagem do laser fracionado não ablativo 1550nm/1927nm e o retorno imediato à rotina.",
        cta: "Comente 'PELE' para conhecer a condição de lançamento.",
      },
      {
        formato: "Carrossel",
        titulo: "Melasma, linhas finas e poros: como o Pisom age sem ferir a superfície",
        gancho: "Renovação inteligente de dentro para fora.",
        roteiroCurto:
          "Mostre como as microzonas térmicas estimulam colágeno preservando a camada externa da pele.",
        cta: "Salve e agende sua avaliação pelo WhatsApp.",
      },
      {
        formato: "Stories",
        titulo: "Peles morenas e negras também podem fazer laser de rejuvenescimento!",
        gancho: "Segurança real para todos os fototipos Fitzpatrick I a VI.",
        roteiroCurto:
          "Quebre um dos maiores mitos da estética e convide para a semana inaugural.",
        cta: "Toque no link e garanta seu horário.",
      },
      {
        formato: "Bastidores",
        titulo: "Configurando os padrões de escaneamento do Pisom",
        gancho: "12 níveis de densidade para respeitar exatamente o que sua pele precisa.",
        roteiroCurto:
          "Mostre o equipamento operando e reforce o cuidado personalizado da clínica.",
        cta: "Agende sua avaliação diagnóstica.",
      },
    ],
  },

  sonofrax: {
    slug: "sonofrax",
    categoriaMarketing: "Laser CO₂ Intraoral & Tratamento do Ronco/Sono",
    ticketMedioSugerido: 1400,
    metaSessoesSugerida: 18,
    promessaPrincipal:
      "Laser CO₂ especializado em procedimentos intraorais e tratamento do ronco: precisão térmica com preservação tecidual, menos desconforto e recuperação acelerada.",
    diferenciaisVenda: [
      "Fototermólise seletiva com mínimo dano colateral aos tecidos adjacentes",
      "Aplicações em ronco (uvuloplastia), frenectomia e tecidos moles intraorais",
      "Braço articulado de 7 juntas e protocolos precisos em tela 12,1\"",
    ],
    doresPaciente: [
      "Ronco crônico que prejudica a qualidade do sono do paciente e do parceiro(a)",
      "Medo de cirurgias convencionais com bisturi e pós-operatório doloroso",
      "Busca por solução moderna, rápida e ambulatorial para tecidos moles intraorais",
    ],
    procedimentoEstrela: "Protocolo Noites Silenciosas (Tratamento a Laser do Ronco)",
    comboSugerido: "Programa Sono & Respiração (Avaliação + Ciclo completo de sessões)",
    bonusAncoragem: "Avaliação anatômica detalhada da via aérea/palato na semana de estreia",
    ganchoEvento: "Semana do Sono & Qualidade de Vida — Avaliações Sonofrax",
    objecaoPrincipal: "O tratamento a laser para ronco dói ou exige afastamento?",
    respostaObjecao:
      "A tecnologia CO₂ do Sonofrax promove indução térmica controlada e localizada, preservando os tecidos ao redor para um procedimento muito mais confortável.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Ronco não é 'normal': como o laser intraoral devolve noites tranquilas",
        gancho: "Mande esse vídeo para quem ronca — ou para quem não consegue dormir ao lado!",
        roteiroCurto:
          "Explique de forma clara o papel do palato mole no ronco e como o laser CO₂ atua na firmeza e remodelação tecidual.",
        cta: "Agende sua avaliação pelo link da bio.",
      },
      {
        formato: "Carrossel",
        titulo: "Laser CO₂ intraoral vs. bisturi convencional: o que muda para o paciente?",
        gancho: "Mais precisão, menos sangramento e regeneração mais rápida.",
        roteiroCurto:
          "Apresente as vantagens em frenectomias, lesões de tecido mole e tratamentos do sono.",
        cta: "Tire suas dúvidas pelo WhatsApp da clínica.",
      },
      {
        formato: "Stories",
        titulo: "Enquete: você ou seu parceiro(a) acorda cansado por causa do ronco?",
        gancho: "Dormir bem muda sua energia, humor e saúde cardiovascular.",
        roteiroCurto:
          "Apresente o Sonofrax recém-chegado à clínica e abra a agenda de avaliações.",
        cta: "Clique no link e reserve sua consulta.",
      },
      {
        formato: "Bastidores",
        titulo: "Apresentando o Sonofrax no consultório",
        gancho: "Tecnologia laser de precisão agora faz parte da nossa rotina clínica.",
        roteiroCurto:
          "Mostre o equipamento, destaque certificação ANVISA Classe III e a precisão do braço articulado.",
        cta: "Agende seu horário de avaliação.",
      },
    ],
  },

  "ultramed-hifu": {
    slug: "ultramed-hifu",
    categoriaMarketing: "HIFU — Ultrassom Micro e Macrofocado (Lifting & Contorno)",
    ticketMedioSugerido: 1500,
    metaSessoesSugerida: 22,
    promessaPrincipal:
      "Ultrassom Focalizado de Alta Intensidade (HIFU): efeito lifting até a camada SMAS e redução de gordura localizada sem agulhas, sem cirurgia e sem downtime.",
    diferenciaisVenda: [
      "Atua da derme superficial (1,5mm) até o SMAS (4,5mm) e gordura profunda (13mm)",
      "Totalmente não invasivo: paciente faz a sessão e volta às atividades no mesmo dia",
      "Efeito lifting progressivo com estímulo contínuo de colágeno",
    ],
    doresPaciente: [
      "Queda das bochechas, bigode chinês e papada sem querer preenchimento exagerado",
      "Flacidez facial e corporal buscando naturalidade",
      "Medo de agulhas ou cirurgias plásticas",
    ],
    procedimentoEstrela: "Protocolo Lifting SMAS Natural (Full Face + Papada)",
    comboSugerido: "Combo Banco de Colágeno (HIFU Full Face + Pescoço + Retorno 60 dias)",
    bonusAncoragem: "Tratamento de papada ou região dos olhos incluso na condição de lançamento",
    ganchoEvento: "HIFU Day — Lifting Sem Cirurgia e Sem Agulhas",
    objecaoPrincipal: "Em quanto tempo vejo o resultado do HIFU?",
    respostaObjecao:
      "Muitas pacientes já percebem um efeito de sustentação imediato, mas o pico do resultado acontece entre 60 e 90 dias, conforme o novo colágeno é produzido.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Lifting natural sem preenchimento e sem cirurgia: conheça o poder do HIFU",
        gancho: "Se você tem medo de ficar com o rosto artificial, essa tecnologia foi feita para você.",
        roteiroCurto:
          "Explique que o HIFU não coloca volume: ele desperta o seu próprio colágeno até a camada muscular (SMAS).",
        cta: "Comente 'HIFU' para receber as vagas do nosso HIFU Day.",
      },
      {
        formato: "Carrossel",
        titulo: "1,5mm a 13mm: o que cada profundidade do Ultramed HIFU trata",
        gancho: "Da linha fina ao contorno corporal em uma única plataforma.",
        roteiroCurto:
          "Mostre de forma visual as profundidades faciais (colágeno/SMAS) e corporais (gordura localizada).",
        cta: "Salve e agende seu mapeamento facial.",
      },
      {
        formato: "Stories",
        titulo: "O que é 'Poupança de Colágeno' e por que começar agora?",
        gancho: "A partir dos 30 anos perdemos colágeno todo ano — mas dá para reverter.",
        roteiroCurto:
          "Apresente o Ultramed HIFU na clínica e abra as 10 vagas VIP de lançamento.",
        cta: "Toque no link do WhatsApp para garantir a sua.",
      },
      {
        formato: "Bastidores",
        titulo: "LEDs de acoplagem em tempo real: precisão e segurança em cada disparo",
        gancho: "Tecnologia inteligente que confirma o acoplamento perfeito na pele.",
        roteiroCurto:
          "Mostre o aplicador com LED e explique o cuidado técnico da equipe.",
        cta: "Agende sua avaliação personalizada.",
      },
    ],
  },

  "ultramed-intimy": {
    slug: "ultramed-intimy",
    categoriaMarketing: "HIFU Estética Corporal, Facial & Saúde Íntima",
    ticketMedioSugerido: 1450,
    metaSessoesSugerida: 22,
    promessaPrincipal:
      "Ultrassom focalizado completo para contorno corporal, rejuvenescimento facial e cuidado da saúde íntima feminina — sem agulhas e sem tempo de recuperação.",
    diferenciaisVenda: [
      "4 aplicadores (Corporal, Facial, Pontual e Íntimo) em um único sistema",
      "Atuação não invasiva em flacidez, celulite, gordura localizada e saúde íntima",
      "Conforto, privacidade e retorno imediato à rotina",
    ],
    doresPaciente: [
      "Flacidez e celulite que reduzem a confiança no verão",
      "Desconfortos íntimos pós-parto ou menopausa (flacidez, bem-estar íntimo)",
      "Desejo de autocuidado completo em um só lugar de confiança",
    ],
    procedimentoEstrela: "Protocolo Mulher Plena (Contorno + Bem-Estar Íntimo ou Facial)",
    comboSugerido: "Jornada Autocuidado 360° (3 sessões íntimas ou corporais com acompanhamento)",
    bonusAncoragem: "Consulta individualizada em ambiente privativo + avaliação facial cortesia",
    ganchoEvento: "Semana Saúde & Autoestima Feminina — Lançamento Ultramed Intimy",
    objecaoPrincipal: "O tratamento íntimo com HIFU é invasivo ou doloroso?",
    respostaObjecao:
      "Não é cirúrgico, não usa agulhas e não exige afastamento. É realizado com total privacidade e conforto em consultório.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Saúde íntima também é autoestima — e hoje existe tecnologia sem cirurgia",
        gancho: "Um assunto que muitas mulheres têm vergonha de perguntar, mas que muda a qualidade de vida.",
        roteiroCurto:
          "Fale com acolhimento e elegância sobre pós-parto, menopausa e firmeza íntima usando ultrassom focalizado.",
        cta: "Envie 'PRIVADO' no direct para conversar com sigilo no WhatsApp.",
      },
      {
        formato: "Carrossel",
        titulo: "Corpo, face e intimidade: 3 pilares do Ultramed Intimy",
        gancho: "Uma tecnologia pensada para acompanhar cada fase da mulher.",
        roteiroCurto:
          "Explique as indicações corporais (celulite/gordura), faciais (colágeno) e íntimas com linguagem respeitosa.",
        cta: "Salve e agende seu atendimento exclusivo.",
      },
      {
        formato: "Stories",
        titulo: "Caixa de perguntas anônima sobre flacidez corporal e saúde íntima",
        gancho: "Pergunte sem receio — respondo tudo com clareza e acolhimento.",
        roteiroCurto:
          "Crie conexão genuína com a audiência feminina e apresente a agenda de lançamento.",
        cta: "Link direto para agendamento sigiloso.",
      },
      {
        formato: "Bastidores",
        titulo: "Ambiente preparado com conforto e acolhimento para sua experiência",
        gancho: "Cada detalhe da sala foi pensado para você se sentir segura.",
        roteiroCurto:
          "Mostre a sala organizada, registro ANVISA e os aplicadores dedicados.",
        cta: "Fale com nossa equipe pelo WhatsApp.",
      },
    ],
  },

  "ultramed-mpt": {
    slug: "ultramed-mpt",
    categoriaMarketing: "HIFU MPT 9D — Nova Geração de Lifting & Escultura",
    ticketMedioSugerido: 1850,
    metaSessoesSugerida: 20,
    promessaPrincipal:
      "Tecnologia HIFU MPT 9D de nova geração: sessões mais rápidas, maior cobertura por disparo e efeito lifting facial e corporal de alto impacto sem cirurgia.",
    diferenciaisVenda: [
      "Tecnologia MPT (Micro-Pulsed Technology) com aplicadores 2D, 9D e PEN Round",
      "Maior densidade térmica e cobertura por disparo — mais conforto e rapidez",
      "Versatilidade total: face, áreas delicadas (olhos/lábios), corpo e íntimo",
    ],
    doresPaciente: [
      "Busca pelo que há de mais moderno em lifting não cirúrgico",
      "Flacidez no terço inferior, pálpebras, pescoço ou abdômen",
      "Desejo de resultado expressivo com sessão rápida e sem marcas",
    ],
    procedimentoEstrela: "Protocolo Lifting 9D MPT (Full Face + Pescoço + Olhos com PEN)",
    comboSugerido: "Experiência MPT Signature (Face + Papada + Sessão de reforço PEN)",
    bonusAncoragem: "Acabamento na região dos olhos/sobrancelhas com aplicador PEN incluso",
    ganchoEvento: "MPT 9D Experience Day — A Nova Geração do Lifting",
    objecaoPrincipal: "Qual a diferença do HIFU MPT para o ultrassom microfocado tradicional?",
    respostaObjecao:
      "A tecnologia Micro-Pulsed (MPT) entrega energia de forma mais densa, rápida e confortável, alcançando inclusive áreas curvas e delicadas com o aplicador PEN.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Chegou a evolução do ultrassom microfocado: conheça o HIFU MPT 9D",
        gancho: "Se você já amava o ultrassom microfocado, espere até conhecer a versão MPT 9D.",
        roteiroCurto:
          "Mostre os aplicadores 2D, 9D e PEN do Ultramed MPT e explique os 3 ganhos: rapidez, conforto e definição.",
        cta: "Comente '9D' para receber o convite do nosso Experience Day.",
      },
      {
        formato: "Carrossel",
        titulo: "Por que o aplicador PEN muda o resultado ao redor dos olhos e boca?",
        gancho: "Os detalhes que rejuvenescem o olhar sem mudar sua expressão.",
        roteiroCurto:
          "Explique como o aplicador pontual alcança áreas delicadas que aplicadores retos não atingiam bem.",
        cta: "Agende sua avaliação de lifting 9D pelo link da bio.",
      },
      {
        formato: "Stories",
        titulo: "Vagas VIP para o 1º MPT Experience Day da clínica",
        gancho: "Condição exclusiva de lançamento válida apenas para os primeiros agendamentos.",
        roteiroCurto:
          "Mostre a contagem de disparos na tela inteligente, o preparo da clínica e o link de reserva.",
        cta: "Garanta seu horário direto no WhatsApp.",
      },
      {
        formato: "Bastidores",
        titulo: "Treinamento avançado da equipe na tecnologia MPT 9D",
        gancho: "Equipamento de ponta exige mão treinada.",
        roteiroCurto:
          "Bastidores do treinamento prático reforçando autoridade técnica.",
        cta: "Fale conosco e entre na lista prioritária.",
      },
    ],
  },

  velaryan: {
    slug: "velaryan",
    categoriaMarketing: "Fototerapia & Laser de Diodo Terapêutico 4 Comprimentos",
    ticketMedioSugerido: 380,
    metaSessoesSugerida: 35,
    promessaPrincipal:
      "Laser de diodo terapêutico com 4 comprimentos de onda simultâneos (660nm, 808nm, 850nm e 980nm): fototerapia corporal, reparo tecidual acelerado e protocolos multirregião.",
    diferenciaisVenda: [
      "4 comprimentos de onda configuráveis individualmente (660nm a 980nm)",
      "Aplicação simultânea em múltiplas regiões — otimiza tempo e resultados",
      "Atua em gordura localizada, inflamação, dor e reparo tecidual pós-procedimentos",
    ],
    doresPaciente: [
      "Gordura localizada e inflamação crônica buscando terapia não invasiva",
      "Recuperação lenta após procedimentos estéticos ou cirúrgicos",
      "Falta de tempo para tratar várias regiões em sessões separadas",
    ],
    procedimentoEstrela: "Protocolo Fototerapia Sculpt & Repair (Multirregião)",
    comboSugerido: "Pacote Desinflamação & Contorno (8 sessões de Velaryan)",
    bonusAncoragem: "Avaliação corporal + 1 sessão de fototerapia regenerativa associada",
    ganchoEvento: "Semana Luz & Regeneração — Conheça o Velaryan",
    objecaoPrincipal: "Fototerapia a laser realmente gera resultado em gordura e reparo?",
    respostaObjecao:
      "O Velaryan é um laser Classe 4 com até 4000mW por aplicador em 4 comprimentos de onda, entregando bioestimulação profunda muito superior a LEDs comuns.",
    ideiasConteudo: [
      {
        formato: "Reels",
        titulo: "Não é LED comum: entenda o poder do Laser Terapêutico de 4 comprimentos",
        gancho: "A luz certa na potência certa acelera resultados corporais e regeneração.",
        roteiroCurto:
          "Mostre o Velaryan operando com múltiplos aplicadores ao mesmo tempo e explique os benefícios.",
        cta: "Comente 'LUZ' para conhecer os protocolos de lançamento.",
      },
      {
        formato: "Carrossel",
        titulo: "4 aplicações que o Velaryan potencializa na nossa clínica",
        gancho: "Contorno corporal, pós-operatório, controle inflamatório e reparo tecidual.",
        roteiroCurto:
          "Explique como ele pode ser usado sozinho ou potencializando outros tratamentos da clínica.",
        cta: "Salve e agende sua avaliação.",
      },
      {
        formato: "Stories",
        titulo: "Sessão relaxante, sem dor e tratando várias áreas ao mesmo tempo",
        gancho: "Otimize seu tempo enquanto a fototerapia trabalha pelo seu corpo.",
        roteiroCurto:
          "Mostre o conforto da sessão e abra os horários especiais de estreia.",
        cta: "Reserve seu pacote de lançamento pelo WhatsApp.",
      },
      {
        formato: "Bastidores",
        titulo: "Como combinamos o Velaryan nos nossos protocolos exclusivos",
        gancho: "Tecnologia integrada para entregar resultados mais rápidos e confortáveis.",
        roteiroCurto:
          "Explique aos pacientes atuais como o novo equipamento eleva os tratamentos que eles já amam.",
        cta: "Pergunte sobre o upgrade na sua próxima visita.",
      },
    ],
  },
};

export function getEquipmentPlaybook(slug: string): EquipmentPlaybook {
  return (
    EQUIPMENT_PLAYBOOKS[slug] ?? {
      slug,
      categoriaMarketing: "Tecnologia Estética Premium",
      ticketMedioSugerido: 900,
      metaSessoesSugerida: 25,
      promessaPrincipal:
        "Tecnologia médica de alta performance para entregar resultados visíveis, seguros e naturais na sua clínica.",
      diferenciaisVenda: [
        "Protocolos personalizáveis para diferentes perfis de pacientes",
        "Segurança operacional e certificação de alto padrão",
        "Diferenciação competitiva imediata na sua região",
      ],
      doresPaciente: [
        "Busca por resultados reais sem procedimentos agressivos",
        "Desejo de atendimento seguro e personalizado",
      ],
      procedimentoEstrela: "Protocolo Assinatura de Lançamento",
      comboSugerido: "Jornada Completa (3 sessões + acompanhamento exclusivo)",
      bonusAncoragem: "Avaliação diagnóstica personalizada inclusa na semana de estreia",
      ganchoEvento: "Open Day de Lançamento — Nova Tecnologia na Clínica",
      objecaoPrincipal: "Esse procedimento é indicado para o meu caso?",
      respostaObjecao:
        "Cada protocolo é calibrado individualmente na avaliação para entregar o melhor resultado com máxima segurança.",
      ideiasConteudo: [
        {
          formato: "Reels",
          titulo: "Chegou a nova tecnologia na nossa clínica",
          gancho: "Investimos no que há de mais moderno para elevar seus resultados.",
          roteiroCurto: "Apresente o equipamento, os benefícios principais e abra a lista VIP.",
          cta: "Comente 'EU QUERO' para receber os detalhes.",
        },
        {
          formato: "Carrossel",
          titulo: "Para quem a nova tecnologia é indicada?",
          gancho: "Descubra se esse protocolo resolve a sua principal queixa.",
          roteiroCurto: "Liste indicações, benefícios e o passo a passo da avaliação.",
          cta: "Agende seu horário pelo WhatsApp.",
        },
        {
          formato: "Stories",
          titulo: "Bastidores e abertura da lista VIP",
          gancho: "Vagas limitadas com condição especial de estreia.",
          roteiroCurto: "Mostre o equipamento na sala e abra link para reserva.",
          cta: "Toque no link para garantir sua vaga.",
        },
        {
          formato: "Bastidores",
          titulo: "Equipe treinada e sala pronta",
          gancho: "Segurança e excelência em cada detalhe.",
          roteiroCurto: "Mostre a preparação técnica antes do primeiro atendimento.",
          cta: "Fale com nossa recepção.",
        },
      ],
    }
  );
}
