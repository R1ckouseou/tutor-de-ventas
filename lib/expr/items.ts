// Expressions et formulations naturelles (espagnol d'Espagne).
// t : "sens" (expression → sens en français), "fill" (compléter), "fr2es" (formulation naturelle), "fix" (phrase correcte)
export type ExprItem = {
  t: "sens" | "fill" | "fr2es" | "fix";
  theme: "idiomes" | "quotidien" | "vente" | "fauxamis";
  q: string;
  a: string;
  d: string[];
  x: string; // explication + exemple
  diff: 1 | 2 | 3;
};

export const ITEMS: ExprItem[] = [
  // Expressions imagées : quel sens ?
  { t: "sens", theme: "idiomes", diff: 1, q: "Estar en las nubes", a: "Être dans la lune", d: ["Être aux anges", "Être débordé", "Être en avion"], x: "« Perdona, estaba en las nubes. »" },
  { t: "sens", theme: "idiomes", diff: 1, q: "Costar un ojo de la cara", a: "Coûter les yeux de la tête", d: ["Coûter trois fois rien", "Demander beaucoup d'efforts", "Être difficile à voir"], x: "« Ese hotel cuesta un ojo de la cara. »" },
  { t: "sens", theme: "idiomes", diff: 1, q: "Ser pan comido", a: "Être un jeu d'enfant", d: ["Être affamé", "Être bon marché", "Être déjà terminé"], x: "« Montar la ficha en la web es pan comido. »" },
  { t: "sens", theme: "idiomes", diff: 1, q: "Tomar el pelo a alguien", a: "Se moquer de quelqu'un, le faire marcher", d: ["Couper les cheveux à quelqu'un", "Flatter quelqu'un", "Faire peur à quelqu'un"], x: "« ¿Me estás tomando el pelo? »" },
  { t: "sens", theme: "idiomes", diff: 1, q: "Meter la pata", a: "Faire une gaffe", d: ["Se blesser au pied", "S'enfuir", "Travailler dur"], x: "« Metí la pata con el precio. »" },
  { t: "sens", theme: "idiomes", diff: 1, q: "Echar una mano", a: "Donner un coup de main", d: ["Frapper quelqu'un", "Abandonner", "Faire signe de la main"], x: "« ¿Me echas una mano con las maletas? »" },
  { t: "sens", theme: "idiomes", diff: 1, q: "Ir al grano", a: "Aller droit au but", d: ["Faire les courses", "Perdre son temps", "Partir à la campagne"], x: "Très utile en rendez-vous : « Voy al grano: … »" },
  { t: "sens", theme: "idiomes", diff: 1, q: "Estar en el mismo barco", a: "Être dans le même bateau", d: ["Partir en croisière", "Être concurrents", "Être en désaccord"], x: "« Hoteleros y guías estamos en el mismo barco. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "No tener pelos en la lengua", a: "Ne pas mâcher ses mots", d: ["Être timide", "Parler très peu", "Mentir facilement"], x: "« Pedro no tiene pelos en la lengua. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Estar hasta las narices", a: "En avoir ras le bol", d: ["Être enrhumé", "Être très curieux", "Être débordé de travail"], x: "« Estoy hasta las narices de las comisiones de Booking. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Dar en el clavo", a: "Mettre dans le mille", d: ["Faire du bricolage", "Se tromper complètement", "Insister lourdement"], x: "« Ha dado usted en el clavo. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Ponerse las pilas", a: "Se mettre au travail, se ressaisir", d: ["Faire une sieste", "Se mettre en colère", "Partir en vacances"], x: "« Hay que ponerse las pilas antes del verano. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Andarse por las ramas", a: "Tourner autour du pot", d: ["Faire de la randonnée", "Hésiter à acheter", "Se disputer"], x: "« No me ando por las ramas: el precio es 1.500 €. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Hablar por los codos", a: "Être un moulin à paroles", d: ["Parler à voix basse", "Faire de grands gestes", "Parler franchement"], x: "« Javier habla por los codos. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Consultarlo con la almohada", a: "Laisser la nuit porter conseil", d: ["Dormir beaucoup", "Refuser poliment", "Demander l'avis du patron"], x: "Objection classique : « Lo consulto con la almohada y le digo algo. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Quedarse de piedra", a: "Rester stupéfait", d: ["Rester immobile par peur", "Être têtu", "Avoir froid"], x: "« Me quedé de piedra al ver el precio. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Echar el ojo a algo", a: "Avoir quelque chose en vue, le repérer", d: ["Surveiller quelqu'un", "Ignorer quelque chose", "Jeter un sort"], x: "« Le he echado el ojo al pack con vídeo. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Venir como anillo al dedo", a: "Tomber à pic", d: ["Être un cadeau de mariage", "Être trop serré", "Arriver en retard"], x: "« Su propuesta me viene como anillo al dedo. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Tirar la casa por la ventana", a: "Faire de grosses dépenses, ne pas regarder à la dépense", d: ["Déménager", "Faire le grand ménage", "Faire faillite"], x: "« Para la inauguración tiraron la casa por la ventana. »" },
  { t: "sens", theme: "idiomes", diff: 2, q: "Ser uña y carne", a: "Être inséparables", d: ["Être en conflit", "Être de la même famille", "Être très maigre"], x: "« Carmen y su hermana son uña y carne. »" },
  { t: "sens", theme: "idiomes", diff: 3, q: "Dar gato por liebre", a: "Tromper sur la marchandise", d: ["Être généreux", "Changer d'avis", "Aller très vite"], x: "Peur du prospect : « No quiero que me den gato por liebre. »" },
  { t: "sens", theme: "idiomes", diff: 3, q: "Hacer su agosto", a: "Faire son beurre, gagner beaucoup d'argent", d: ["Partir en vacances en août", "Fermer pour l'été", "Faire des heures sup"], x: "« Con Semana Santa, los hoteles hacen su agosto. »" },
  { t: "sens", theme: "idiomes", diff: 3, q: "Montar un pollo", a: "Faire un scandale, une scène", d: ["Cuisiner un plat", "Organiser une fête", "Monter une entreprise"], x: "Familier (Espagne) : « El cliente montó un pollo en recepción. »" },
  { t: "sens", theme: "idiomes", diff: 3, q: "Estar al loro", a: "Être attentif, aux aguets", d: ["Parler sans arrêt", "Être en retard", "Être malade"], x: "Familier (Espagne) : « Hay que estar al loro de las nuevas tendencias. »" },
  { t: "sens", theme: "idiomes", diff: 3, q: "Estar a tope", a: "Être complet, à fond", d: ["Être au sommet de la montagne", "Être épuisé", "Être en promotion"], x: "« En agosto el hotel está a tope. »" },
  { t: "sens", theme: "idiomes", diff: 3, q: "Llover sobre mojado", a: "Un malheur n'arrive jamais seul", d: ["Faire un temps magnifique", "Être inutile", "Avoir de la chance"], x: "« Primero la obra, luego la lluvia: llueve sobre mojado. »" },
  { t: "sens", theme: "idiomes", diff: 3, q: "Ser un rollo", a: "Être barbant, ennuyeux", d: ["Être compliqué à installer", "Être rapide", "Être délicieux"], x: "« Rellenar esos formularios es un rollo. »" },

  // Compléter l'expression
  { t: "fill", theme: "idiomes", diff: 1, q: "Más vale ___ que nunca.", a: "tarde", d: ["pronto", "mañana", "poco"], x: "Mieux vaut tard que jamais." },
  { t: "fill", theme: "idiomes", diff: 1, q: "Echar una ___", a: "mano", d: ["pierna", "cabeza", "vuelta"], x: "Donner un coup de main." },
  { t: "fill", theme: "idiomes", diff: 1, q: "Costar un ojo de la ___", a: "cara", d: ["cabeza", "mano", "vida"], x: "Coûter les yeux de la tête." },
  { t: "fill", theme: "idiomes", diff: 1, q: "Meter la ___", a: "pata", d: ["mano", "nariz", "pierna"], x: "Faire une gaffe." },
  { t: "fill", theme: "idiomes", diff: 1, q: "Ser ___ comido", a: "pan", d: ["pastel", "queso", "plato"], x: "Être un jeu d'enfant." },
  { t: "fill", theme: "idiomes", diff: 1, q: "Ir al ___", a: "grano", d: ["punto", "centro", "fondo"], x: "Aller droit au but." },
  { t: "fill", theme: "idiomes", diff: 2, q: "Dar en el ___", a: "clavo", d: ["blanco", "punto", "martillo"], x: "Mettre dans le mille." },
  { t: "fill", theme: "idiomes", diff: 2, q: "Ponerse las ___", a: "pilas", d: ["botas", "gafas", "manos"], x: "Se mettre au travail." },
  { t: "fill", theme: "idiomes", diff: 2, q: "Hablar por los ___", a: "codos", d: ["dedos", "ojos", "hombros"], x: "Être un moulin à paroles." },
  { t: "fill", theme: "idiomes", diff: 2, q: "Estar hasta las ___", a: "narices", d: ["orejas", "rodillas", "cejas"], x: "En avoir ras le bol." },
  { t: "fill", theme: "idiomes", diff: 2, q: "Venir como anillo al ___", a: "dedo", d: ["cuello", "brazo", "oído"], x: "Tomber à pic." },
  { t: "fill", theme: "idiomes", diff: 2, q: "Consultarlo con la ___", a: "almohada", d: ["familia", "cama", "noche"], x: "Laisser la nuit porter conseil." },
  { t: "fill", theme: "idiomes", diff: 2, q: "Al mal tiempo, buena ___", a: "cara", d: ["suerte", "lluvia", "comida"], x: "Faire contre mauvaise fortune bon cœur." },
  { t: "fill", theme: "idiomes", diff: 2, q: "No hay mal que por ___ no venga", a: "bien", d: ["nada", "siempre", "suerte"], x: "À quelque chose malheur est bon." },
  { t: "fill", theme: "idiomes", diff: 3, q: "Hacer su ___", a: "agosto", d: ["julio", "verano", "negocio"], x: "Faire son beurre." },
  { t: "fill", theme: "idiomes", diff: 3, q: "Quien mucho abarca, poco ___", a: "aprieta", d: ["gana", "tiene", "vende"], x: "Qui trop embrasse mal étreint." },
  { t: "fill", theme: "idiomes", diff: 3, q: "En casa del herrero, cuchillo de ___", a: "palo", d: ["hierro", "plata", "oro"], x: "Les cordonniers sont les plus mal chaussés." },

  // Small talk : la formulation naturelle
  { t: "fr2es", theme: "quotidien", diff: 1, q: "Ça marche !", a: "¡Vale!", d: ["¡Funciona!", "¡Camina!", "¡Está marchando!"], x: "« Vale » est partout en Espagne : d'accord, ok, ça marche." },
  { t: "fr2es", theme: "quotidien", diff: 1, q: "Ça dépend.", a: "Depende.", d: ["Eso cuelga.", "Se depende.", "Es dependiente."], x: "Simple et naturel : « Depende del día. »" },
  { t: "fr2es", theme: "quotidien", diff: 1, q: "À tout à l'heure !", a: "¡Hasta luego!", d: ["¡A toda la hora!", "¡Hasta toda hora!", "¡En la hora!"], x: "« Hasta luego » sert aussi d'au revoir courant." },
  { t: "fr2es", theme: "quotidien", diff: 1, q: "Tu as raison.", a: "Tienes razón.", d: ["Eres razón.", "Estás en razón.", "Tienes la razón tuya."], x: "On « a » raison : tener razón." },
  { t: "fr2es", theme: "quotidien", diff: 1, q: "Il n'y a pas de quoi.", a: "No hay de qué.", d: ["No hay de cuál.", "No es de qué.", "No hay nada que."], x: "Aussi : « De nada »." },
  { t: "fr2es", theme: "quotidien", diff: 1, q: "Pas de souci !", a: "¡Sin problema!", d: ["¡Ninguna preocupación!", "¡No hay cuidado!", "¡No tengo pena!"], x: "Aussi : « No te preocupes »." },
  { t: "fr2es", theme: "quotidien", diff: 2, q: "Ça me dit bien (j'en ai envie).", a: "Me apetece.", d: ["Me dice bien.", "Me hace ganas.", "Tengo envidia."], x: "« Envidia » = jalousie ! « ¿Te apetece un café? »" },
  { t: "fr2es", theme: "quotidien", diff: 2, q: "Bon appétit !", a: "¡Que aproveche!", d: ["¡Buen apetito!", "¡Que comas bien!", "¡A comer bien!"], x: "Se dit même à des inconnus en passant près de leur table." },
  { t: "fr2es", theme: "quotidien", diff: 2, q: "Désolé, je suis en retard.", a: "Perdona, llego tarde.", d: ["Estoy desolado, estoy en retraso.", "Soy desolado del retraso.", "Me excuso, soy tarde."], x: "On « arrive tard » : llegar tarde." },
  { t: "fr2es", theme: "quotidien", diff: 2, q: "On se tutoie ?", a: "¿Nos tuteamos?", d: ["¿Nos decimos tú?", "¿Hablamos en tú?", "¿Tutoyamos?"], x: "En Espagne, le tutoiement arrive vite, même en affaires." },
  { t: "fr2es", theme: "quotidien", diff: 2, q: "Ça fait longtemps !", a: "¡Cuánto tiempo!", d: ["¡Hace largo tiempo!", "¡Mucho tiempo hace eso!", "¡Eso hace largo!"], x: "Pour des retrouvailles : « ¡Cuánto tiempo sin verte! »" },
  { t: "fr2es", theme: "quotidien", diff: 2, q: "J'ai hâte !", a: "¡Tengo muchas ganas!", d: ["¡Tengo prisa!", "¡Estoy apresurado!", "¡Tengo hasta!"], x: "« Tener prisa » = être pressé." },
  { t: "fr2es", theme: "quotidien", diff: 2, q: "Ça vaut le coup.", a: "Merece la pena.", d: ["Vale el golpe.", "Merece el golpe.", "Hace el golpe."], x: "Aussi : « Vale la pena »." },
  { t: "fr2es", theme: "quotidien", diff: 3, q: "Je suis à l'aise ici.", a: "Aquí estoy a gusto.", d: ["Aquí estoy a la aise.", "Aquí soy cómodo.", "Aquí estoy en aise."], x: "« Estar a gusto » = se sentir bien quelque part." },
  { t: "fr2es", theme: "quotidien", diff: 3, q: "Ça m'est égal.", a: "Me da igual.", d: ["Me hace igual.", "Es igual de mí.", "Me da lo igual."], x: "Très courant : « Me da igual, elige tú. »" },

  // Rendez-vous de vente
  { t: "fr2es", theme: "vente", diff: 1, q: "On est d'accord ?", a: "¿Estamos de acuerdo?", d: ["¿Somos de acuerdo?", "¿Estamos en acuerdo?", "¿Tenemos acuerdo?"], x: "Estar de acuerdo, toujours avec « estar »." },
  { t: "fr2es", theme: "vente", diff: 1, q: "Ça vous intéresse ?", a: "¿Le interesa?", d: ["¿Le es interesante?", "¿Está interesado de esto?", "¿Le hace interés?"], x: "Interesar fonctionne comme gustar : « ¿Le interesa? »" },
  { t: "fr2es", theme: "vente", diff: 1, q: "Faire de la publicité", a: "Hacer publicidad", d: ["Hacer de la publicidad", "Hacer la pub", "Dar publicidad de"], x: "Pas d'article partitif en espagnol." },
  { t: "fr2es", theme: "vente", diff: 2, q: "(Au téléphone) Allô ?", a: "¿Dígame?", d: ["¿Escucho?", "¿Hola, quién?", "¿Sí, alo?"], x: "En Espagne on décroche avec « ¿Dígame? », « ¿Sí? » ou « ¿Diga? »." },
  { t: "fr2es", theme: "vente", diff: 2, q: "Je vous appelle de la part de Petit Futé.", a: "Le llamo de parte de Petit Futé.", d: ["Me permito llamarle de la parte de Petit Futé.", "Le llamo a la parte de Petit Futé.", "Le llamo por parte de Petit Futé."], x: "« De parte de » sans article." },
  { t: "fr2es", theme: "vente", diff: 2, q: "Prendre rendez-vous", a: "Concertar una cita", d: ["Tomar un rendez-vous", "Prender una cita", "Hacer un rendez-vous"], x: "Aussi : « quedar » entre amis, « pedir cita » chez le médecin." },
  { t: "fr2es", theme: "vente", diff: 2, q: "Je vous envoie un devis.", a: "Le mando un presupuesto.", d: ["Le mando un devis.", "Le mando un precio previsto.", "Le mando un deviso."], x: "Devis = presupuesto." },
  { t: "fr2es", theme: "vente", diff: 2, q: "Sans engagement", a: "Sin compromiso", d: ["Sin engaño", "Sin empeño", "Sin obligación de contrato"], x: "« Engaño » = tromperie : attention !" },
  { t: "fr2es", theme: "vente", diff: 2, q: "Le rapport qualité-prix", a: "La relación calidad-precio", d: ["El reporte calidad-precio", "El rapport calidad-precio", "La razón calidad-precio"], x: "« Tiene muy buena relación calidad-precio. »" },
  { t: "fr2es", theme: "vente", diff: 2, q: "Concrètement, qu'est-ce que ça change ?", a: "En concreto, ¿qué cambia?", d: ["Concretamente, ¿qué eso cambia?", "En concreto, ¿qué es que cambia?", "¿Qué cambia eso de concreto?"], x: "Pas de « est-ce que » en espagnol." },
  { t: "fr2es", theme: "vente", diff: 2, q: "Avoir du succès", a: "Tener éxito", d: ["Tener suceso", "Hacer éxito", "Estar excitado"], x: "« Suceso » = événement ; « excitado » a un sens… à éviter." },
  { t: "fr2es", theme: "vente", diff: 3, q: "C'est une affaire (une bonne occasion) !", a: "¡Es una ganga!", d: ["¡Es un buen asunto!", "¡Es una buena afera!", "¡Es un buen caso!"], x: "Ganga = bonne affaire, prix très avantageux." },
  { t: "fr2es", theme: "vente", diff: 3, q: "Je reviens vers vous (je vous redis).", a: "Ya le digo algo.", d: ["Vuelvo hacia usted.", "Regreso a usted.", "Le revengo."], x: "Aussi : « Le vuelvo a llamar ». Et le prospect : « Ya te diré » (souvent un non poli)." },
  { t: "fr2es", theme: "vente", diff: 3, q: "Je vous laisse y réfléchir.", a: "Le dejo que lo piense.", d: ["Le dejo reflejar.", "Le dejo a reflexionar.", "Le permito pensarlo."], x: "Dejar que + subjonctif." },
  { t: "fr2es", theme: "vente", diff: 3, q: "Ça vous arrange ? (c'est avantageux pour vous)", a: "¿Le conviene?", d: ["¿Le arregla?", "¿Le es arreglado?", "¿Le va a arreglar?"], x: "Convenir = arranger : « ¿Le conviene el jueves? »" },
  { t: "fr2es", theme: "vente", diff: 3, q: "Je compte sur vous.", a: "Cuento con usted.", d: ["Cuento sobre usted.", "Calculo en usted.", "Me fío sobre usted."], x: "Contar con alguien." },

  // Faux amis et gallicismes : quelle phrase est correcte ?
  { t: "fix", theme: "fauxamis", diff: 1, q: "Je me suis rendu compte que…", a: "Me di cuenta de que…", d: ["Realicé que…", "Me rendí cuenta que…"], x: "« Realizar » = réaliser un projet, pas se rendre compte." },
  { t: "fix", theme: "fauxamis", diff: 1, q: "Je suis sûr.", a: "Estoy seguro.", d: ["Soy seguro.", "Tengo seguro."], x: "« Seguro » de quelque chose : avec estar." },
  { t: "fix", theme: "fauxamis", diff: 1, q: "Nous restons deux nuits.", a: "Nos quedamos dos noches.", d: ["Restamos dos noches.", "Nos restamos dos noches."], x: "« Restar » = soustraire. Rester = quedarse." },
  { t: "fix", theme: "fauxamis", diff: 1, q: "Je suis en train de préparer l'offre.", a: "Estoy preparando la oferta.", d: ["Estoy en tren de preparar la oferta.", "Soy preparando la oferta."], x: "Être en train de = estar + gérondif." },
  { t: "fix", theme: "fauxamis", diff: 1, q: "Il y a beaucoup de clients.", a: "Hay muchos clientes.", d: ["Están muchos clientes.", "Hay mucho de clientes."], x: "Hay + nom, sans « de »." },
  { t: "fix", theme: "fauxamis", diff: 1, q: "Je n'ai pas le temps.", a: "No tengo tiempo.", d: ["No tengo el tiempo.", "No hay el tiempo."], x: "Pas d'article après la négation ici." },
  { t: "fix", theme: "fauxamis", diff: 1, q: "Je suis gêné.", a: "Me da vergüenza.", d: ["Estoy embarazado.", "Soy embarazoso."], x: "« Embarazada » = enceinte !" },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Je vous attends à l'accueil.", a: "Le espero en recepción.", d: ["Le atiendo en recepción.", "Le espero a la recepción."], x: "« Atender » = s'occuper de quelqu'un." },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Je vais demander au directeur.", a: "Voy a preguntar al director.", d: ["Voy a demandar al director.", "Voy a pedir al director."], x: "« Demandar » = poursuivre en justice. Pedir = demander quelque chose." },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Je te rappelle.", a: "Te vuelvo a llamar.", d: ["Te voy a recordar.", "Te rellamo."], x: "« Recordar » = rappeler un souvenir, se souvenir." },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Les gens sont très sympathiques.", a: "La gente es muy simpática.", d: ["Las gentes son muy simpáticas.", "La gente son muy simpáticos."], x: "« La gente » est singulier." },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Je viens de signer.", a: "Acabo de firmar.", d: ["Vengo de firmar.", "Vengo a firmar."], x: "Venir de + infinitif = acabar de." },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Il faut que tu viennes.", a: "Tienes que venir.", d: ["Falta que vengas.", "Hace falta que vienes."], x: "Ou « Hace falta que vengas » (avec subjonctif)." },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Fais attention !", a: "¡Ten cuidado!", d: ["¡Haz atención!", "¡Haz cuidado!"], x: "Tener cuidado. Aussi : « prestar atención »." },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Je me suis trompé.", a: "Me he equivocado.", d: ["Me he trompado.", "Me he engañado."], x: "« Engañar » = tromper quelqu'un (mentir)." },
  { t: "fix", theme: "fauxamis", diff: 2, q: "Ce produit a beaucoup de succès.", a: "Este producto tiene mucho éxito.", d: ["Este producto tiene mucho suceso.", "Este producto hace mucho éxito."], x: "« Suceso » = fait divers, événement." },
  { t: "fix", theme: "fauxamis", diff: 3, q: "Ça fait trois ans que je travaille ici.", a: "Llevo tres años trabajando aquí.", d: ["Son tres años que trabajo aquí.", "Esto hace tres años que trabajo aquí."], x: "Llevar + durée + gérondif : très naturel." },
  { t: "fix", theme: "fauxamis", diff: 3, q: "J'ai un rendez-vous avec le gérant.", a: "Tengo una reunión con el gerente.", d: ["Tengo un rendez-vous con el gerente.", "Tengo una cita al gerente."], x: "Reunión (pro) ou cita (médecin, rendez-vous perso)." },
];
