// Contenido: frases y lo resaltado en el libro. Para agregar frases, sumá un renglón [texto, autor].
const BIBLIA = [
["Mira que te mando que te esfuerces y seas valiente: no temas ni desmayes, porque Jehová tu Dios será contigo en donde quiera que fueres.","Josué 1:9"],
["Todo lo puedo en Cristo que me fortalece.","Filipenses 4:13"],
["En toda labor hay fruto: mas la palabra de los labios solamente empobrece.","Proverbios 14:23"],
["Mas sed hacedores de la palabra, y no tan solamente oidores, engañándoos a vosotros mismos.","Santiago 1:22"],
["Escribe la visión, y declárala en tablas, para que corra el que leyere en ella.","Habacuc 2:2"],
["Encomienda a Jehová tus obras, y tus pensamientos serán afirmados.","Proverbios 16:3"],
["Los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.","Isaías 40:31"],
["Porque no nos ha dado Dios el espíritu de temor, sino el de fortaleza, y de amor, y de templanza.","2 Timoteo 1:7"],
["No nos cansemos, pues, de hacer bien; que a su tiempo segaremos, si no hubiéremos desmayado.","Gálatas 6:9"],
["Ve a la hormiga, oh perezoso, mira sus caminos, y sé sabio.","Proverbios 6:6"],
["Y todo lo que hagáis, hacedlo de ánimo, como al Señor, y no a los hombres.","Colosenses 3:23"],
["Todo lo que te viniere a la mano para hacer, hazlo según tus fuerzas.","Eclesiastés 9:10"],
["Los pensamientos del solícito ciertamente van a abundancia; mas todo presuroso, indefectiblemente a pobreza.","Proverbios 21:5"],
["No temas, que yo soy contigo; no desmayes, que yo soy tu Dios que te esfuerzo.","Isaías 41:10"],
["Encomienda a Jehová tu camino, y espera en él; y él hará.","Salmos 37:5"],
["Si Dios por nosotros, ¿quién contra nosotros?","Romanos 8:31"],
["Así que, no os congojéis por el día de mañana; que el día de mañana traerá su fatiga: basta al día su afán.","Mateo 6:34"],
["Porque siete veces cae el justo, y se torna a levantar.","Proverbios 24:16"],
["Pedid, y se os dará; buscad, y hallaréis; llamad, y se os abrirá.","Mateo 7:7"],
["Desea, y nada alcanza el alma del perezoso: mas el alma de los diligentes será engordada.","Proverbios 13:4"],
["Porque cual es su pensamiento en su alma, tal es él.","Proverbios 23:7"],
["Es pues la fe la sustancia de las cosas que se esperan, la demostración de las cosas que no se ven.","Hebreos 11:1"],
["Sobre toda cosa guardada guarda tu corazón; porque de él mana la vida.","Proverbios 4:23"],
["Reformaos por la renovación de vuestro entendimiento.","Romanos 12:2"]
];
const DEL_LIBRO = [
["El éxito depende solamente de lo que estás haciendo en este momento.","Brian Tracy"],
["Lo que importa no es lo que dices, deseas, esperas o intentas sino lo que haces.","Brian Tracy"],
["No eres lo que crees que eres, sino que eres lo que crees.","Brian Tracy"],
["La felicidad es la realización progresiva de un objetivo digno o ideal.","Brian Tracy"],
["Eres el responsable. Nadie va a rescatarte, todo depende de ti.","Brian Tracy"],
["La regla para la felicidad es nunca enojarse o molestarse por algo que no puedes cambiar.","Brian Tracy"],
["El antídoto para el miedo es la autoconfianza.","Brian Tracy"],
["Nunca hagas o dejes de hacer algo porque tienes miedo de lo que los demás puedan pensar de ti.","Brian Tracy"],
["Mientras más pronto fracases, más rápido obtendrás éxito.","Brian Tracy"],
["Cuando tienes grandes objetivos por lograr, nada te impedirá alcanzarlos.","Brian Tracy"],
["Al trabajar cada día en tu objetivo, desarrollarás ímpetu.","Brian Tracy"],
["Continúa actualizando tus conocimientos y habilidades y reúne más información como si tu futuro dependiera de ello, porque así es.","Brian Tracy"],
["Mientras más persistas, más fuerte serás, y mientras más fuerte seas, cuanto más serás capaz de persistir.","Brian Tracy"],
["Sólo hay una persona en el mundo que puede evitar que tengas éxito, y eres tú.","Brian Tracy"],
["Sin importar lo que suceda, nunca me rendiré.","Brian Tracy"],
["El secreto para el éxito siempre ha sido el mismo: comienza y continúa.","Brian Tracy"],
["No puedes construir una reputación basada en lo que harás.","Henry Ford"],
["Haz lo que te da miedo y la muerte del miedo será segura.","Ralph Waldo Emerson"],
["Todo se reduce al valor en el momento crucial.","Margaret Thatcher"],
["Tener miedo es regalar tu poder. Haz lo que te asusta y lo recuperarás.","Darren Hardy"],
["Vive como si fueras a morir mañana. Aprende como si fueras a vivir para siempre.","Mahatma Gandhi"],
["Hay mil excusas para el fracaso, pero nunca una buena razón.","Mark Twain"],
["No importa qué tan lento vayas, lo importante es nunca detenerse.","Confucio"],
["Mantente enfocado, persigue tus sueños y sigue avanzando hacia tus metas.","LL Cool J"],
["Nadie puede hacerte sentir inferior sin tu consentimiento.","Eleanor Roosevelt"],
["Mantén tu cara siempre hacia el sol y las sombras caerán detrás de ti.","Walt Whitman"],
["El fracaso no me sobrecogerá jamás, si mi determinación para alcanzar el éxito es lo suficientemente poderosa.","Og Mandino"],
["Actúa como si fuera imposible fracasar, y así será.","Dorothea Brande"],
["El que tiene un porqué para vivir puede soportar casi cualquier cómo.","Friedrich Nietzsche"],
["Nada es demasiado difícil si se divide en pequeñas tareas.","Henry Ford"],
["La procrastinación es el asesino natural de la actitud. No hay nada más fatigoso que una tarea incompleta.","William James"],
["El éxito es una consecuencia y no debe ser un objetivo.","Gustave Flaubert"],
["Los ganadores nunca renuncian y los inconstantes e inseguros nunca ganan.","Vince Lombardi"],
["No me juzgues por mis éxitos, júzgame por las veces que me caí y volví a levantarme.","Nelson Mandela"],
["Primero hacemos nuestros hábitos y luego nuestros hábitos nos hacen a nosotros.","John Dryden"]
];
const MOTIVACION = [
["Lo que la mente puede concebir y creer, lo puede lograr.","Napoleon Hill, Piense y hágase rico"],
["No te elevás al nivel de tus metas: caés al nivel de tus sistemas.","James Clear, Hábitos atómicos"],
["Empezá con un fin en mente.","Stephen Covey, Los 7 hábitos"],
["Cuando ya no podemos cambiar una situación, tenemos el desafío de cambiarnos a nosotros mismos.","Viktor Frankl, El hombre en busca de sentido"],
["No es que tengamos poco tiempo, sino que perdemos mucho.","Séneca, Sobre la brevedad de la vida"],
["Lo que se interpone en el camino se vuelve camino.","Marco Aurelio, Meditaciones"],
["No nos perturban las cosas, sino lo que pensamos de ellas.","Epicteto, Enquiridión"],
["Un viaje de mil millas comienza con un solo paso.","Lao Tse, Tao Te Ching"],
["Quien empezó ya tiene la mitad hecha: atrevete a saber, empezá.","Horacio, Epístolas"],
["Pueden porque creen que pueden.","Virgilio, Eneida"],
["Caminante, no hay camino, se hace camino al andar.","Antonio Machado"],
["Intentalo otra vez. Fracasá otra vez. Fracasá mejor.","Samuel Beckett, Rumbo a peor"]
];
const CAPITULOS = [
{n:"Introducción",t:"Ganar es para ganadores",r:[
"El éxito depende solamente de lo que estás haciendo en este momento.",
"¿Cuál es tu activo más valioso? También es tu reputación.",
"Puedes medir tu nivel de éxito por el porcentaje de tiempo que eres una persona realmente feliz.",
"La felicidad es la realización progresiva de un objetivo digno o ideal."]},
{n:"Capítulo 1",t:"El mayor obstáculo para el éxito",nota:["Definición de hábito","Los hábitos se desarrollan mediante la adopción de nueva información, ya sea positiva o negativa, y la repetición de acciones basadas en esa información hasta que dichas acciones se tornan automáticas."],r:[
"El mayor obstáculo para el éxito es que las personas tienen hábitos negativos.",
"Los peores hábitos están basados en tus creencias autolimitantes. Éstas son áreas en las que crees estar limitado de alguna manera, aunque puede no ser cierto; en consecuencia, actúas como si fuera verdad, y entonces se convierte en una realidad para ti.",
"El punto de partida para un mayor éxito es que te tomes un tiempo para cuestionar tus suposiciones automáticas, las cuales te impiden tener éxito.",
"La peor de todas las creencias autolimitantes es el miedo al fracaso.",
"Tus acciones, hora por hora y minuto por minuto, te dicen a ti y a todos a tu alrededor quién eres realmente y qué es lo que quieres.",
"La peor enfermedad, la que quebranta y sabotea la mayor parte del éxito, se llama excusitis: “una inflamación de la glándula para hacer excusas”.",
"La gente en pleno funcionamiento nunca se queja, no da explicaciones. Simplemente lo hacen o no lo hacen.",
"Elimina el lenguaje de fracaso de tu vocabulario. Rehúsate a decir cosas como “Lo intentaré” o “Haré mi mejor esfuerzo”.",
"Aquí está el secreto para el éxito: no más excusitis para ti. Decídete a desarrollar hábitos de alto rendimiento."]},
{n:"Capítulo 2",t:"Toma el control de tu vida",nota:["La culpa","Es la responsable de las emociones negativas."],r:[
"Tienes que hacerte 100 por ciento responsable de la persona que eres hoy, por todo lo que has hecho y alcanzado, y por todo lo que alcanzarás.",
"Aceptar la responsabilidad personal es la gran diferencia entre ganadores y perdedores, entre líderes y seguidores.",
"El único obstáculo para la felicidad y la emoción positiva es la emoción negativa.",
"Di las palabras “¡Soy responsable!” cada vez que te sientas enojado o molesto acerca de algo o alguien.",
"Estas palabras “soy responsable” te regresan al asiento del conductor. Te permiten tomar el control de tu vida, pasando de víctima a vencedor.",
"Lo único que puedes hacer con una experiencia infeliz es aprender de ella, luego déjala ir.",
"Cuando aceptas la responsabilidad, recuperas el control de tu vida. Te conviertes en un maestro de las circunstancias en lugar de una víctima."]},
{n:"Capítulo 3",t:"Atrévete a ir hacia adelante",r:[
"El antídoto para el miedo es la autoconfianza.",
"¡Sólo imagina! ¿Cómo sería tu vida si vivieras sin miedo?",
"La manera de superar tus miedos es hacer de manera deliberada lo que te da miedo, una y otra vez, hasta que el miedo desaparezca.",
"La verdad es que nadie está pensando en ti en absoluto.",
"Conforme avanzas hacia la persona o situación que temes, tu miedo desaparece y es remplazado por valor. Si te alejas, el miedo crecerá.",
"Si quieres incrementar tu tasa de éxito, duplica tu tasa de fracaso.",
"El proceso para el éxito es simple: decide lo que quieres hacer; toma acción inmediatamente; falla y aprende rápidamente; vuelve a intentarlo, una y otra vez, hasta que triunfes.",
"Mientras más fracases, más valor y confianza desarrollarás hasta que seas imparable."]},
{n:"Capítulo 4",t:"Decide qué es lo que realmente quieres",imp:1,ir:["metas","Ir a mis metas"],r:[
"Un proceso básico para establecer objetivos, en siete pasos: tus valores, tu visión, tu misión, tu propósito, tus metas, tus prioridades y tus acciones."],
pasos:["Cómo lograr una meta",["Decidí exactamente qué querés. Que lo entienda un chico de seis años.","Escribila.","Ponele una fecha límite. No hay metas irreales, sólo fechas límite irreales.","Hacé una lista de todo lo que se te ocurra para alcanzarla.","Organizá la lista: qué va primero, segundo y tercero.","Tomá acción ya. Da el primer paso.","Hacé algo todos los días, siete días a la semana."]]},
{n:"Capítulo 5",t:"Supera la procrastinación",imp:1,ir:["hoy","Ir a mi día"],r:[
"La procrastinación es un comportamiento aprendido.",
"Practica la procrastinación creativa: conscientemente decide que no harás actividades de bajo valor hasta completar las actividades de alto valor.",
"Para superar la procrastinación, identifica los factores que te hacen procrastinar hoy y pensar en cuántos de ellos aplican para ti.",
"Falta de prioridades: porque no has planeado ni organizado tu tarea por secuencia y prioridad.",
"Debes ver estos factores como enemigos, como obstáculos que te bloquean para alcanzar tu verdadero potencial.",
"Hay varios trucos que puedes aplicar para superar la procrastinación y volcarte a tus tareas más importantes."],
pasos:["Los ocho trucos",["Hacé una lista de tareas ordenada.","Cortá la tarea en rebanadas, como un salame.","Queso suizo: trabajá cinco o diez minutos sin parar.","Regla 80/20: buscá el 20 % que da casi todo el resultado.","Recompensate por empezar y por terminar.","Prometéselo a otra persona.","Empezá de inmediato, antes de mirar el celular.","Quedate en una sola tarea hasta terminarla al 100 %."]]},
{n:"Capítulo 6",t:"Conviértete en un aprendiz de por vida",r:[
"Vive como si fueras a morir mañana. Aprende como si fueras a vivir para siempre.",
"Los antídotos para la duda y el miedo son el conocimiento y las habilidades.",
"Las personas más exitosas siguen rituales diarios. Son cosas que hacen en automático, una y otra vez.",
"La gente exitosa planea su día por adelantado. Hacen una lista, por lo general la noche anterior. Organizan la lista por prioridad y eligen lo más importante que pueden hacer ese día.",
"Tu trabajo es conectar continuamente más puntos. Aprender más cosas.",
"“Decido irme a dormir más inteligente que cuando desperté en la mañana.”",
"Hazlo un ritual. Aprende y practica algo nuevo cada día."]},
{n:"Capítulo 7",t:"Nunca te rindas",r:[
"La persistencia y la determinación siempre han sido las cualidades más importantes para el éxito.",
"Mientras más te esfuerces para persistir en la adversidad, más te respetarás y te sentirás más poderoso.",
"La persistencia es un hábito, y como cualquier hábito, lo puedes desarrollar en ti con práctica y repetición.",
"Tu mente subconsciente es muy poderosa. Puedes programarla previamente para nunca rendirte.",
"Sólo hay una persona en el mundo que puede evitar que tengas éxito, y eres tú.",
"¿Cómo te vuelves imparable? Simplemente te repites “¡Soy imparable!”, una y otra vez. Luego, sin importar qué pase, rehúsate a parar hasta que hayas alcanzado tus objetivos."]},
{n:"Conclusión",t:"Un buen momento para estar vivo",r:["El secreto para el éxito siempre ha sido el mismo: comienza y continúa."]}
];
const FACTORES = [
["Falta de claridad","No sé bien qué tengo que hacer.","Escribí en una sola línea cómo se ve esto terminado."],
["Falta de ambición","No lo quiero tanto.","Volvé a leer el porqué de tu meta. Si no te mueve, cambiá la meta."],
["Falta de prioridades","No sé por dónde empezar.","Marcá una sola tarea como A y hacé esa."],
["Sobrecarga","Tengo demasiadas cosas.","Pasá todo lo que sea C para mañana. Quedate con una."],
["Falta de preparación","No tengo todo a mano.","Juntá lo que necesitás. Sólo eso ya te mete en la tarea."],
["Falta de energía","Estoy sin pilas.","Tomá agua, caminá diez minutos y hoy acostate temprano."],
["Falta de conocimiento","No sé cómo hacerlo.","La primera rebanada es averiguarlo: buscá o preguntá diez minutos."],
["Falta de autodisciplina","No arranco.","No negocies: cinco minutos, ahora. Después decidís si seguís."]
];
const PLAN = [
["valores","Tus valores","¿En qué creés? De todo lo que te importa, ¿qué es lo más importante?"],
["vision","Tu visión","Con una varita mágica, dentro de cinco años tu vida es perfecta. ¿Cómo se ve? ¿Qué hacés? ¿Cuánto ganás?"],
["mision","Tu misión","¿Qué querés lograr con tu vida, para vos, tu familia y tus clientes?"],
["proposito","Tu propósito","¿Por qué hacés lo que hacés? ¿Cuál es tu porqué?"],
["prioridades","Tus prioridades","¿Cuáles son las acciones más importantes que podés tomar cada día?"],
["acciones","Tus acciones","¿Qué vas a hacer ya, en este minuto?"]
];
// Tragate ese sapo: ideas de Brian Tracy contadas con palabras propias (no son citas textuales).
const FRASES_SAPO = [
["Tu sapo es la tarea más grande y más importante. Comételo primero.","Idea de Tragate ese sapo"],
["Si tenés que comerte dos sapos, empezá por el más feo.","Idea de Tragate ese sapo"],
["Si tenés que comerte un sapo, no sirve quedarse mirándolo.","Idea de Tragate ese sapo"],
["Nunca hay tiempo para todo, pero siempre hay tiempo para lo más importante.","Idea de Tragate ese sapo"],
["Pensá en papel: lo que no está escrito es sólo un deseo.","Idea de Tragate ese sapo"],
["Una tarea por vez, hasta el final.","Idea de Tragate ese sapo"]
];
const PRINCIPIOS = [
["Poné la mesa","Decidí qué querés y escribilo. Sin claridad no hay por dónde empezar.",["metas","Escribir un objetivo"]],
["Planeá cada día por adelantado","Armá la lista la noche anterior. Los minutos de plan te ahorran horas.",["manana","Armar la lista de mañana"]],
["Aplicá el 80/20 a todo","De diez cosas de tu lista, dos valen más que las otras ocho juntas. Encontralas."],
["Pensá en las consecuencias","Preguntate qué pasa si no lo hacés. Si no pasa nada, no era importante."],
["Practicá la procrastinación creativa","Vas a dejar cosas sin hacer igual. Elegí vos cuáles: las de poco valor."],
["Usá siempre el método ABCDE","Ponele una letra a cada tarea y no toques una B mientras quede una A."],
["Enfocate en tus áreas clave","¿Para qué te pagan? Buscá en cuál de esas áreas estás más flojo y mejorala.",["plan","Anotarlo en mi plan"]],
["Aplicá la regla de tres","Tres tareas dan casi todo tu valor. Descubrilas y dedicales la mayor parte del tiempo.",["plan","Anotar mis tres"]],
["Preparate a fondo antes de empezar","Dejá todo a mano y el escritorio limpio, así no tenés excusa para levantarte."],
["Un barril a la vez","No mires todo el desierto: andá hasta el próximo barril que se ve."],
["Mejorá tus habilidades clave","Cuanto mejor sos en algo, menos lo pateás. Estudiá un poco todos los días."],
["Encontrá el cuello de botella","¿Qué es lo que más frena tu meta ahora? Resolvé eso antes que el resto."],
["Ponete presión","Hacé de cuenta que te vas un mes de viaje mañana. ¿Qué dejarías terminado hoy?"],
["Motivate para la acción","Hablate bien, buscá lo bueno de cada tropiezo y no te quejes."],
["La tecnología es una pésima jefa","Silenciá el celular y no lo mires hasta terminar el sapo."],
["La tecnología es una gran empleada","Usala a favor: alarmas, bloqueos y una sola lista."],
["Enfocá tu atención","Nada de saltar entre cosas. Trabajá un rato largo, descansá y volvé."],
["Cortá la tarea en rebanadas","Si es enorme, hacé un solo pedacito. Terminarlo te da ganas del siguiente."],
["Creá bloques grandes de tiempo","Reservá en tu día un rato fijo y sin interrupciones para lo importante."],
["Trabajá con urgencia","Arrancá rápido y mantené el ritmo. Repetite: hacelo ya."],
["Una sola tarea hasta el final","Cada vez que la dejás y volvés, perdés impulso. Quedate hasta terminarla."]
];
const AREAS = ["Trabajo y dinero","Salud","Familia y relaciones","Crecimiento personal","Fe","Otro"];
PLAN.push(["tres","Mis tres tareas clave","Si sólo pudieras hacer tres cosas en tu trabajo, ¿cuáles aportan casi todo el valor?"],["floja","Mi área más floja","¿Qué habilidad, si la hicieras excelente, tendría el mayor impacto en tu vida?"]);

// Recordatorios: [clave, título, explicación, frase para repetirse, lo resaltado en el libro]
const RECORDAR = [
["confianza","Autoconfianza","El miedo se achica cuando hacés lo que te asusta. No esperes a sentirte listo: hacelo y la confianza viene después.","Yo puedo con esto.","El antídoto para el miedo es la autoconfianza."],
["fracaso","No digas fracaso","Sacá la palabra de tu vocabulario. Lo que hubo fue una experiencia: mirá qué te enseñó y volvé a probar.","No fracasé, aprendí.","Mientras más fracases, más valor y confianza desarrollarás hasta que seas imparable."],
["responsable","Soy responsable","Cuando te enojes, no busques culpables. Decilo en voz alta y volvés a manejar vos.","¡Soy responsable!","Estas palabras “soy responsable” te regresan al asiento del conductor."],
["excusas","Cero excusitis","No te quejes ni des explicaciones. Lo hacés o no lo hacés.","Sin excusas: lo hago.","Aquí está el secreto para el éxito: no más excusitis para ti."],
["opinion","Lo que piensen los demás","Cada uno está ocupado con su propia vida. Que la opinión ajena no decida por vos.","Vivo mi vida, no la de ellos.","La verdad es que nadie está pensando en ti en absoluto."],
["creencias","Cuestioná tus límites","Cuando pienses “yo no soy bueno para eso”, preguntate quién lo dijo y si de verdad es cierto.","Si se aprende, lo puedo aprender.","No eres lo que crees que eres, sino que eres lo que crees."],
["soltar","Aprendé y soltá","Lo que ya pasó no se cambia. Quedate con la lección y dejá ir el resto.","Aprendo y sigo.","Lo único que puedes hacer con una experiencia infeliz es aprender de ella, luego déjala ir."],
["imparable","Soy imparable","Cuando quieras largar todo, repetilo y hacé una cosa más.","¡Soy imparable!","Sin importar lo que suceda, nunca me rendiré."],
["hechos","Hechos, no palabras","No cuentes lo que vas a hacer. Hacelo y que se note.","Hablo menos, actúo más.","Lo que importa no es lo que dices, deseas, esperas o intentas sino lo que haces."],
["sapo","Primero el sapo","Antes del celular y de lo fácil, la tarea más importante.","Primero lo difícil."],
["foco","Una cosa por vez","Elegí una tarea y quedate hasta terminarla. Cada interrupción te hace arrancar de nuevo.","Termino esto y después sigo."],
["bajo","Dejá sin hacer lo que no suma","No vas a llegar a todo. Elegí a propósito qué queda afuera.","Esto hoy no me acerca a mi meta.","Practica la procrastinación creativa: conscientemente decide que no harás actividades de bajo valor hasta completar las actividades de alto valor."],
["aprender","Aprendé algo cada día","Leé, escuchá o practicá un rato todos los días. Es lo que te saca la duda.","Hoy me acuesto sabiendo algo más.","Los antídotos para la duda y el miedo son el conocimiento y las habilidades."],
["manana","Planeá la noche anterior","Dejá la lista hecha antes de dormir y mañana arrancás sin pensar.","Mi mañana ya está decidida."],
["continuar","Comenzá y continuá","No hace falta que salga perfecto. Hace falta que mañana sigas.","Un paso más.","El secreto para el éxito siempre ha sido el mismo: comienza y continúa."]
];
// En lugar de decir… / decí…
const PALABRAS = [
["Fracasé","Aprendí cómo no se hace"],["Lo voy a intentar","Lo voy a hacer"],["Voy a hacer mi mejor esfuerzo","Lo voy a terminar"],["No puedo","Todavía no sé cómo"],
["Es culpa de otro","Soy responsable"],["No tengo tiempo","Hoy no es mi prioridad"],["Mañana empiezo","Empiezo ahora, cinco minutos"],["Soy un desastre","Me equivoqué y lo corrijo"]
];
const PREGUNTAS = [
["Mi vida hoy",["¿Qué es lo que de verdad quiero?","¿Qué porcentaje del tiempo soy realmente feliz? ¿Qué lo subiría?","Si alguien mirara sólo lo que hice esta semana, ¿qué diría que me importa?","¿Qué estoy diciendo que voy a hacer y todavía no hice?","¿Por qué cosas estoy agradecido hoy?"]],
["Responsabilidad",["¿A quién estoy culpando por algo que depende de mí?","¿Qué excusa repito más? ¿Qué pasaría si dejara de usarla?","¿Qué experiencia tengo que soltar, y qué me enseñó?","¿De qué me quejo que podría cambiar?"]],
["Miedo y confianza",["¿Cómo sería mi vida si viviera sin miedo?","¿Qué haría si supiera que no puedo fallar?","¿Qué dejé de hacer por miedo a lo que piensen los demás?","¿Qué creo que no puedo hacer? ¿Quién dijo que es cierto?","¿Cuándo tuve miedo y lo hice igual? ¿Qué pasó después?"]],
["Metas y objetivos",["Si pudiera lograr una sola meta este año, ¿cuál cambiaría todo lo demás?","¿Por qué la quiero? ¿Es mía o es lo que esperan de mí?","¿Qué es lo que más me frena hoy para llegar?","¿Cómo se ve mi vida perfecta dentro de cinco años?","¿Qué tendría que aprender para lograrlo?"]],
["Procrastinación",["¿Qué sapo vengo esquivando hace días?","¿Qué estoy haciendo para no hacer lo importante?","¿Qué pasa si no hago esto nunca? ¿Y si lo hago hoy?","¿Qué puedo dejar de hacer esta semana?"]],
["Hábitos",["¿Qué hábito me está frenando más?","¿Qué hace todos los días la persona que quiero ser?","¿A qué hora del día rindo mejor, y en qué la uso?","¿Qué hábito chiquito, repetido un año, me cambiaría la vida?"]],
["No rendirme",["¿Qué me salió mal hace poco y qué aprendí?","¿Qué cosa difícil ya superé, y cómo lo hice?","¿Por qué empecé con esto?","¿Cuál es el próximo paso más chico que puedo dar?"]]
];
// [hábito, después de qué, versión de 2 minutos, qué dejar listo, qué me puede frenar, qué hago si pasa]
const HABITOS = [
["Mente y aprendizaje",[
["Leer 20 minutos por día","Después de cenar","Leer una página","El libro sobre la almohada","Estar cansado","Leo una sola página y listo"],
["Escribir mis metas cada mañana","Después del café o el mate","Escribir una sola meta","El cuaderno y la lapicera en la mesa","Levantarme apurado","La escribo en el celular mientras viajo"],
["Aprender algo nuevo cada día","Cuando viajo o camino","Escuchar dos minutos de un audio","Un audio ya descargado","Olvidarme los auriculares","Leo un artículo corto antes de dormir"]]],
["Productividad",[
["Comerme el sapo a la mañana","Después de desayunar","Abrir la tarea y hacer dos minutos","La tarea elegida la noche anterior","Ponerme a mirar el celular","Lo dejo en otro cuarto y pongo el reloj de 25 minutos"],
["Planear el día la noche anterior","Después de lavarme los dientes","Anotar una sola tarea para mañana","Esta app abierta en el calendario","Quedarme dormido","La anoto apenas me despierto"],
["Llegar 15 minutos antes","Cuando pongo la alarma","Preparar la ropa","El bolso junto a la puerta","Distraerme antes de salir","Pongo una alarma para la hora de salir"],
["Ordenar mi lugar de trabajo","Cuando termino de trabajar","Guardar tres cosas","Una caja para lo suelto","Querer irme rápido","Guardo tres cosas y me voy"]]],
["Salud y energía",[
["Caminar 30 minutos","Después de almorzar","Ponerme las zapatillas y salir a la puerta","Las zapatillas a la vista","Que llueva","Camino diez minutos adentro de casa"],
["Hacer ejercicio","Cuando llego a casa","Hacer dos minutos de movimiento","La ropa lista sobre la cama","Llegar cansado","Hago sólo los dos minutos"],
["Tomar más agua","Cuando me levanto","Tomar un vaso","Una botella llena a la vista","Olvidarme","Tomo un vaso con cada comida"],
["Acostarme a horario","Después de cenar","Apagar las pantallas","El cargador lejos de la cama","Engancharme con una serie","Corto cuando termina el capítulo"]]],
["Fe y paz",[
["Orar o meditar al despertar","Cuando suena la alarma","Respirar hondo y agradecer una cosa","Un lugar tranquilo elegido","Agarrar el celular primero","Lo dejo boca abajo hasta terminar"],
["Leer la Biblia","Después de desayunar","Leer un versículo","La Biblia en la mesa","Quedarme sin tiempo","Leo un versículo en la pestaña Mente"],
["Anotar tres cosas que agradezco","Cuando me acuesto","Anotar una","El cuaderno en la mesa de luz","Tener un mal día","Busco una sola, aunque sea chiquita"]]],
["Plata y relaciones",[
["Anotar todos mis gastos","Después de cada compra","Anotar el último gasto","Una nota fija en el celular","Olvidarme durante el día","Los anoto todos juntos antes de dormir"],
["Ahorrar una parte de lo que gano","Cuando cobro","Separar un monto chico","Un lugar aparte para el ahorro","Un gasto inesperado","Separo menos, pero separo algo"],
["Tiempo sin celular con mi familia","Cuando nos sentamos a comer","Dejar el celular en otro cuarto","Una caja para los celulares","Que entre un mensaje","Lo contesto cuando terminamos"]]]
];
// Pregunta del día: cambia sola cada día y recién se repite cuando se terminan todas
const DEL_DIA = [
"¿Lo que hice ayer me acercó o me alejó de la vida que quiero?","¿Qué significa el éxito para mí, con mis propias palabras?","Si sigo viviendo igual que este mes, ¿dónde voy a estar en un año?","¿Qué área de mi vida está mejor que hace un año?","¿Qué área de mi vida estoy descuidando?",
"¿De qué estoy orgulloso esta semana?","¿Qué cosa sé que tengo que hacer y sigo esquivando?","¿Estoy ocupado o estoy avanzando?","¿Quién quiero ser dentro de cinco años, y qué haría hoy esa persona?","¿Qué me está robando más tiempo del que merece?",
"¿Qué hice hoy por mi meta más importante?","¿Mis amigos y mi entorno me acercan a lo que quiero?","¿Qué me diría mi yo de diez años más adelante?","¿Qué decisión vengo postergando? ¿Qué me falta para tomarla?","¿Cuándo fue la última vez que hice algo que me daba miedo?",
"Del 1 al 10, ¿qué tan conforme estoy con mi vida hoy? ¿Qué la subiría un punto?","¿En qué gasto energía que no depende de mí?","¿Qué aprendí este mes que antes no sabía?","¿Estoy cumpliendo lo que me prometo a mí mismo?","¿Qué hábito de hoy me va a agradecer mi futuro?",
"¿Qué tendría que dejar de hacer para avanzar más rápido?","¿Persigo lo que quiero yo o lo que esperan los demás?","¿Qué fue lo más difícil de esta semana y qué me enseñó?","¿Cómo traté hoy a las personas que quiero?","Si hoy fuera mi último año, ¿qué cambiaría ya?",
"¿Qué pequeña victoria no estoy festejando?","¿Qué excusa usé esta semana?","¿Qué haría distinto si pudiera empezar el mes de nuevo?","¿Mi forma de usar la plata me acerca a mis metas?","¿Estoy cuidando mi cuerpo como si lo necesitara para lograr todo lo que quiero?",
"¿Qué me da paz, y cuánto lugar le doy en mi semana?","¿Qué talento mío estoy desaprovechando?","¿Qué es lo próximo que tengo que aprender para crecer?","¿A quién le tengo que agradecer o pedir perdón?","¿Qué pensamiento sobre mí mismo me está limitando?",
"¿Qué hice esta semana que me acerca a mi éxito?","Si tuviera que elegir una sola prioridad para este mes, ¿cuál sería?","¿Hablé más de lo que hice, o hice más de lo que hablé?","¿Qué me entusiasma de mi vida ahora mismo?","¿Qué me preocupa, y cuál es el primer paso para resolverlo?",
"¿Qué estoy tolerando que ya no quiero en mi vida?","¿Cómo es un día perfecto para mí? ¿Qué parte puedo vivir hoy?","¿Qué riesgo valdría la pena tomar este año?","¿Me estoy comparando con otros o con quien era ayer?","¿Qué obstáculo se repite, y qué puedo cambiar yo?",
"¿Qué persona exitosa admiro, y qué hace que yo todavía no hago?","¿Siento que Dios, o mi propósito, tiene lugar en mis días?","¿Qué haría hoy si confiara del todo en mí?","¿Qué parte de mi rutina me suma y cuál me resta?","¿Cuándo estuve a punto de rendirme y seguí? ¿Qué me sostuvo?",
"¿Qué quiero que digan de mí las personas que quiero?","¿Cuál es la verdad que me cuesta aceptar?","¿Estoy más cerca de mis objetivos que hace tres meses? ¿Cómo lo sé?","¿Qué puedo simplificar en mi vida?","¿Qué me hizo feliz hoy, aunque sea chiquito?",
"¿Qué oportunidad tengo adelante y no estoy aprovechando?","¿Qué le diría a un amigo que estuviera en mi lugar?","¿Qué quiero haber logrado antes de que termine este año?","¿En qué me convertí por insistir?","¿Qué voy a hacer mañana un poco mejor que hoy?"
];
DEL_DIA.push(
"¿Qué tres palabras describen mi vida en este momento? ¿Cuáles me gustaría que fueran?","¿Qué avance de este año doy por sentado y no valoro?","¿Qué haría esta semana si no tuviera que impresionar a nadie?","¿Qué conversación pendiente me aliviaría tener?","¿Qué hago en mi primera hora del día, y cómo me deja?",
"¿Qué es lo mejor que me pasó en los últimos siete días?","¿En qué me volví más fuerte este año?","¿Qué cosa chiquita, si la arreglo hoy, me saca un peso de encima?","¿Cuánto de mi día elegí yo y cuánto lo eligieron los demás?","¿Qué precio estoy dispuesto a pagar por lo que quiero?",
"¿Qué precio no estoy dispuesto a pagar, aunque me lleve al éxito?","¿Cómo me hablo cuando algo me sale mal?","¿Qué estoy esperando para empezar? ¿Es una razón o una excusa?","¿Qué me enseñó la última persona que me hizo enojar?","¿En qué soy mejor de lo que me animo a reconocer?",
"¿Qué meta mía ya no me entusiasma? ¿La cambio o la suelto?","¿Qué hice esta semana sólo por miedo a decir que no?","¿A qué le tengo que decir que no este mes?","¿Quién me inspira de cerca, y qué puedo copiarle?","¿Qué lugar me recarga de energía, y cuándo voy a volver?",
"¿Cómo quiero sentirme al terminar este día? ¿Qué tiene que pasar para eso?","¿Qué parte de mi trabajo haría aunque no me pagaran?","¿Qué estoy haciendo hoy para ganar mejor mañana?","¿Qué gasto de este mes no volvería a hacer?","¿Qué significa para mí tener suficiente?",
"¿Qué me quita el sueño, y qué parte depende de mí?","¿Qué cosa sencilla me hace bien y casi no hago?","¿Cuánto descanso de verdad, sin pantalla?","¿Qué le está pidiendo mi cuerpo a mi rutina?","¿Qué emoción sentí más esta semana? ¿Qué me quiso decir?",
"¿Qué promesa hecha a otra persona tengo sin cumplir?","¿Soy la clase de amigo que me gustaría tener?","¿A quién hace mucho que no llamo y extraño?","¿Qué persona saca lo mejor de mí? ¿Cuánto tiempo le doy?","¿Qué relación necesita más de mi atención?",
"¿Qué aprendí de mi familia que quiero conservar?","¿Qué costumbre de mi familia quiero cortar conmigo?","¿Qué recuerdo quiero crear este mes con alguien que quiero?","¿Escucho para entender o para contestar?","¿Qué elogio me cuesta aceptar, y por qué?",
"¿Cuál fue mi mejor decisión del último año?","¿Qué decisión tomaría distinta, sabiendo lo que sé ahora?","¿Qué error mío terminó siendo una ventaja?","¿Qué crítica me dolió porque tenía algo de verdad?","¿Qué haría si me diera permiso para equivocarme?",
"¿Qué es lo peor que puede pasar si lo intento? ¿Podría con eso?","¿Qué es lo mejor que puede pasar si me sale bien?","¿Qué me daría vergüenza que otros sepan que quiero? ¿Por qué?","¿En qué momento del día me siento más yo?","¿Qué dejé de hacer que de chico me encantaba?",
"¿Qué sueño viejo todavía me hace ruido?","Si tuviera asegurado el dinero, ¿cómo usaría mis días?","¿Qué problema del mundo o de mi barrio me gustaría ayudar a resolver?","¿A quién ayudé últimamente sin esperar nada?","¿Qué puedo enseñarle a alguien con lo que ya viví?",
"¿Qué huella quiero dejar?","¿Qué valor no negociaría por nada?","¿Viví esta semana de acuerdo con lo que digo que me importa?","¿Dónde hay distancia entre lo que muestro y lo que siento?","¿Qué me gustaría entender mejor de mí?",
"¿Qué tarea, terminada, haría que esta semana valga la pena?","¿Qué estoy complicando que en realidad es simple?","¿Qué tarea podría delegar o dejar de hacer hoy mismo?","¿Qué interrupción se repite todos los días, y cómo la corto?","¿Cuándo trabajo mejor: solo, con alguien, temprano, tarde?",
"¿Qué hice hoy que me gustaría repetir mañana?","¿Qué empecé y dejé por la mitad? ¿Lo termino o lo cierro?","¿Qué resultado estoy esperando sin haber hecho el trabajo?","¿Qué estoy midiendo para saber si avanzo?","¿Qué señal me avisa que me estoy desviando?",
"¿Qué hago cuando nadie me ve? ¿Me gusta la respuesta?","¿Qué disciplina me cuesta y me vendría bien?","¿Qué recompensa me merezco y no me estoy dando?","¿Con qué me distraigo cuando algo me incomoda?","¿Qué pasaría si le dedicara una hora por día a lo que más quiero?",
"¿Qué noticia me gustaría darle a mi familia dentro de seis meses?","¿Qué tiene que ser verdad en tres meses para que me sienta orgulloso?","¿Cuál es el próximo escalón de mi vida, no el último, el próximo?","¿Qué parte del camino estoy disfrutando?","¿Qué tan paciente soy con mi propio proceso?",
"¿Qué me falta: tiempo, conocimiento, plata o decisión?","¿A quién le podría pedir ayuda, y por qué no lo hice?","¿Qué libro, curso o persona me abrió la cabeza este año?","¿Qué opinión cambié en el último tiempo?","¿Qué sé hacer hoy que hace un año no sabía?",
"¿Qué tema me da curiosidad y nunca le dediqué una tarde?","¿Qué consejo doy siempre y no cumplo?","¿Qué estoy fingiendo que no veo?","¿Qué rencor sigo cargando, y para qué me sirve?","¿Me perdoné por aquello que todavía me pesa?",
"¿Qué quiero agradecerle a mi pasado?","¿Qué versión mía ya quedó atrás?","¿Qué cosas buenas tiene mi vida que otra persona soñaría con tener?","¿Qué detalle lindo de hoy casi se me pasa?","¿Qué momento de esta semana quisiera recordar dentro de diez años?",
"¿Qué me da esperanza hoy?","¿En qué momento sentí que no estaba solo?","¿Qué le quiero pedir a Dios, o a la vida, con total sinceridad?","¿Qué tengo que aceptar tal como es?","¿Qué tengo que animarme a cambiar?",
"¿Mi casa y mi espacio me ayudan a estar bien?","¿Qué cosa material me sobra?","¿Cuánto me influye lo que veo en las redes?","¿Qué cuentas o contenidos me hacen sentir peor, y por qué los sigo?","¿Qué haría con dos horas libres si dejara el celular en un cajón?",
"¿Cómo reacciono bajo presión? ¿Qué me gustaría hacer distinto?","¿Qué situación me saca de quicio, y qué puedo preparar para la próxima?","¿Qué límite necesito poner?","¿Dónde estoy siendo demasiado duro conmigo?","¿Dónde estoy siendo demasiado blando conmigo?",
"¿Qué logro ajeno me dio envidia, y qué me dice sobre lo que quiero?","¿Qué estoy sembrando hoy que todavía no se ve?","¿Qué cosecho hoy gracias a algo que hice hace tiempo?","¿Qué haría la versión más valiente de mí esta semana?","¿Qué estoy por lograr si aguanto un poco más?",
"¿Qué título le pondría a esta etapa de mi vida?","Si mi vida fuera una película, ¿qué tendría que hacer ahora el protagonista?","¿Qué quiero dejar cerrado antes de empezar algo nuevo?","¿Qué costumbre nueva quiero que ya sea normal en seis meses?","¿Qué diría mi agenda sobre mis prioridades?",
"¿Qué hice por mí hoy?","¿Qué me gustaría escuchar de alguien? ¿Me lo puedo decir yo?","¿Qué me hace levantarme con ganas?","¿Qué cambió en mí desde que empecé a trabajar en mis metas?","Mirando los últimos seis meses, ¿en qué crecí y qué viene ahora?"
);
