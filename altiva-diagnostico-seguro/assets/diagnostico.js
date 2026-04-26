/**
 * Altiva Diagnóstico Seguro Médico — JS v1.0.0
 * Sin dependencias externas. Vanilla JS puro.
 */
(function () {
  'use strict';

  // ── Configuración ──────────────────────────────────────────────────────────
  var ROOT = document.getElementById('altiva-diagnostico');
  if (!ROOT) return;

  var WHATSAPP_NUMBER = ROOT.getAttribute('data-whatsapp') || '34XXXXXXXXX';
  var PRIVACY_URL     = ROOT.getAttribute('data-privacy')  || '#';
  var TOTAL_STEPS     = 9;  // pasos 1-9; el formulario de contacto no cuenta como step

  // ── Estado ─────────────────────────────────────────────────────────────────
  var state = {
    lang: 'es',
    currentScreen: 'hero', // hero | step | gate | result
    currentStep: 0,         // 1-10
    answers: {},
    scores: {
      particular_score:      0,
      self_employed_score:   0,
      family_score:          0,
      children_score:        0,
      senior_score:          0,
      special_needs_score:   0,
      international_score:   0,
      hospitalization_score: 0,
      no_hospitalization_score: 0,
      no_copay_score:        0,
      low_copay_score:       0,
      high_copay_score:      0,
      digital_services_score: 0,
      extended_dental_score: 0,
      advisory_score:        0,
      price_sensitive_score: 0,
      lead_score_altiva:     0
    },
    utm: {},
    partner: ''
  };

  // ── Traducciones ───────────────────────────────────────────────────────────
  var T = {
    es: {
      hero_badge:    'Altiva Salud · España',
      hero_h1:       'Diagnóstico Altiva Salud de Seguro Médico Privado en España',
      hero_subtitle: 'Responde y descubre el seguro médico privado que mejor encaja contigo.',
      hero_support:  'No necesitas saber de seguros. Te hacemos preguntas sencillas y al final te damos una orientación clara para comparar opciones con criterio.',
      hero_cta:      'Empezar diagnóstico',
      hero_micro:    'Tiempo estimado: 2 minutos.',
      progress:      'Paso {current} de {total}',
      back:          '← Atrás',
      next:          'Continuar',
      sidebar_title: 'Tu diagnóstico se está construyendo',
      sidebar_empty: 'Las respuestas se irán mostrando aquí.',

      // Paso 1
      s1_label:  'Idioma',
      s1_q:      '¿En qué idioma prefieres hacer el diagnóstico?',
      s1_o1:     'Español',
      s1_o2:     'English',

      // Paso 2
      s2_label:  'Perfil',
      s2_q:      '¿Para quién buscas seguro médico?',
      s2_o1:     'Para mí, como particular',
      s2_o2:     'Soy autónomo/a y quiero valorar un seguro médico privado para mí',
      s2_o3:     'Para mi pareja o familia',
      s2_o4:     'Para mis hijos',
      s2_o5:     'Para mi madre, padre o una persona mayor',
      s2_o6:     'Para una persona con discapacidad o necesidades especiales',
      s2_o6m:    'Puede ser para ti o para un familiar. Este caso requiere orientación personalizada.',
      s2_o7:     'Para estudiar, vivir o residir en España',
      s2_o8:     'No lo tengo claro',

      // Paso 3
      s3_label:  'Necesidad principal',
      s3_q:      '¿Qué necesitas principalmente?',
      s3_o1:     'Consultas privadas y especialistas',
      s3_o2:     'Pruebas médicas y seguimiento',
      s3_o3:     'Tranquilidad para mi familia',
      s3_o4:     'Complementar la sanidad pública',
      s3_o5:     'Seguro para residencia, visado o estudios',
      s3_o6:     'Servicios digitales, videoconsulta o atención médica online',
      s3_o6m:    'No es una póliza solo digital. Esta respuesta nos ayuda a valorar aseguradoras y productos con mejores servicios online, videoconsulta o atención remota.',
      s3_o7:     'Comparar precio y coberturas',
      s3_o8:     'No lo sé, quiero orientación',

      // Paso 4
      s4_label:  'Hospitalización',
      s4_q:      '¿Quieres incluir hospitalización privada si hay opciones disponibles para tu edad y situación?',
      s4_o1:     'Sí, quiero valorar una cobertura más completa con hospitalización',
      s4_o2:     'No necesariamente, quiero complementar la sanidad pública',
      s4_o3:     'Depende del precio y de las condiciones',
      s4_o4:     'No lo sé, quiero orientación',

      // Paso 5
      s5_label:  'Copagos',
      s5_q:      'Cuando uses el seguro, ¿qué prefieres respecto a los copagos?',
      s5_clarif: 'Los copagos son pequeños importes que puedes pagar al usar algunos servicios médicos, según la modalidad contratada. Esta pregunta no se refiere a pagar mensual o anual.',
      s5_o1:     'No pagar copagos por cada consulta o servicio incluido',
      s5_o2:     'Pagar copagos pequeños al usar algunos servicios',
      s5_o3:     'Pagar una cuota más baja y asumir copagos más altos si uso servicios',
      s5_o4:     'No lo sé, quiero que me expliquen la diferencia',

      // Paso 6
      s6_label:  'Dental',
      s6_q:      'La cobertura dental básica está incluida. ¿Quieres valorar un complemento dental ampliado?',
      s6_clarif: 'La cobertura dental básica está incluida. Además, según la compañía y el producto, puedes valorar un complemento dental ampliado con más servicios y descuentos.',
      s6_o1:     'Sí, quiero valorar complemento dental ampliado',
      s6_o2:     'No, con la cobertura dental básica incluida es suficiente',
      s6_o3:     'Depende del precio',
      s6_o4:     'No lo sé, quiero que me expliquen la diferencia',

      // Paso 7a
      s7a_label: 'Personas a asegurar',
      s7a_q:     '¿Cuántas personas quieres asegurar?',
      s7a_o1:    '1',
      s7a_o2:    '2',
      s7a_o3:    '3',
      s7a_o4:    '4 o más',
      s7a_o5:    'No lo sé',

      // Paso 7b
      s7b_label: 'Edad principal',
      s7b_q:     'Edad aproximada de la persona principal a asegurar',
      s7b_micro: 'Si buscas seguro para tu madre, padre, hijo/a o una persona a tu cargo, selecciona su edad aproximada.',
      s7b_o1:    'Menos de 18',
      s7b_o2:    '18–35',
      s7b_o3:    '36–50',
      s7b_o4:    '51–59',
      s7b_o5:    '60–69',
      s7b_o6:    '70 o más',

      // Paso 8
      s8_label:  'Póliza actual',
      s8_q:      '¿Actualmente tienes seguro médico privado?',
      s8_o1:     'Sí',
      s8_o2:     'No',
      s8_o3:     'No lo sé',
      s8_q2:     '¿Cuándo vence o se renueva tu póliza actual?',
      s8_r1:     'En menos de 30 días',
      s8_r2:     'En 1–3 meses',
      s8_r3:     'En 3–6 meses',
      s8_r4:     'En más de 6 meses',
      s8_r5:     'No recuerdo la fecha exacta',
      s8_ins:    'Compañía actual (opcional)',
      s8_ins_ph: 'Selecciona o escribe',

      // Paso 9
      s9_label:  'Presupuesto y plazo',
      s9_q1:     '¿Qué prefieres priorizar?',
      s9_o1:     'Busco la opción más ajustada',
      s9_o2:     'Puedo valorar una opción intermedia',
      s9_o3:     'Priorizo cobertura y tranquilidad',
      s9_o4:     'Prefiero que me orienten',
      s9_q2:     '¿Cuándo quieres comparar o contratar?',
      s9_t1:     'Lo antes posible',
      s9_t2:     'Este mes',
      s9_t3:     'Estoy comparando sin prisa',
      s9_t4:     'Solo quiero información',

      // Paso 10 — Gate
      gate_title:  'Tu diagnóstico está casi listo.',
      gate_text:   'Déjanos tus datos para ver el resultado y, si quieres, recibir orientación personalizada de Altiva Salud.',
      f_name:      'Nombre',
      f_phone:     'Teléfono / WhatsApp',
      f_email:     'Email',
      f_city:      'Ciudad o provincia',
      f_contact:   'Preferencia de contacto',
      f_wa:        'WhatsApp',
      f_call:      'Llamada',
      f_mail:      'Email',
      f_privacy:   'Acepto la <a href="{url}" target="_blank" rel="noopener">política de privacidad</a> y autorizo a Altiva Salud a contactar conmigo para orientarme sobre seguros médicos privados, de acuerdo con los datos facilitados en este diagnóstico.',
      f_submit:    'Ver mi diagnóstico',
      f_err_req:   'Campo obligatorio.',
      f_err_email: 'Introduce un email válido.',
      f_err_phone: 'Introduce un teléfono válido.',
      f_err_priv:  'Debes aceptar la política de privacidad para continuar.',

      // Resultado
      res_badge:   'Tu diagnóstico orientativo',
      res_score:   'Lead score: {score}',
      res_why:     'Por qué',
      res_review:  'Conviene revisar',
      res_next:    'Siguiente paso',
      res_wa:      'Hablar con Altiva Salud por WhatsApp',
      res_restart: 'Hacer el diagnóstico de nuevo',
      res_disc:    'Este diagnóstico es orientativo y no constituye una oferta de contratación ni garantiza la aceptación por ninguna aseguradora.',

      // Rutas
      routes: {
        disability:        'Ruta de asesoramiento personalizado por discapacidad o necesidades especiales.',
        international:     'Ruta para extranjeros, estudiantes internacionales o residentes en España.',
        senior:            'Ruta senior con asesoramiento personalizado.',
        children:          'Ruta para hijos y pediatría.',
        family:            'Ruta de seguro médico familiar.',
        self_employed:     'Ruta autónomo/a con seguro médico privado particular.',
        individual:        'Ruta particular.',
        with_hosp:         'Ruta de seguro médico privado completo con hospitalización.',
        without_hosp:      'Ruta de seguro médico privado sin hospitalización para complementar la sanidad pública.',
        no_copay:          'Modalidad sin copago.',
        low_copay:         'Modalidad con copago bajo.',
        high_copay:        'Modalidad con copago alto.',
        comparison:        'Comparativa personalizada.'
      },

      why: {
        disability:    'Has indicado que buscas cobertura para una persona con discapacidad, necesidades especiales o una situación que requiere revisión individual. En estos casos no conviene recomendar una póliza automática.',
        international: 'Has indicado que necesitas seguro para estudiar, vivir, residir o realizar un trámite en España. En estos casos no basta con mirar el precio: también hay que revisar documentación, fechas, certificados, requisitos y condiciones de la póliza.',
        senior:        'Has indicado que buscas cobertura para una persona mayor o que la edad principal supera los 60 años. En estos casos conviene revisar opciones con y sin hospitalización según edad de contratación, compañía, condiciones y presupuesto.',
        children:      'Has indicado que buscas cobertura para tus hijos o que la persona principal a asegurar es menor de edad. En estos casos suele ser importante revisar pediatría, especialistas, urgencias, pruebas, copagos y previsibilidad.',
        family:        'Has indicado que buscas cobertura para varias personas, pareja o familia. En estos casos conviene revisar el uso previsto, edades, pediatría, copagos, hospitalización y presupuesto familiar.',
        self_employed: 'Has indicado que eres autónomo/a y quieres valorar un seguro médico privado para ti. En este caso conviene revisar cobertura, comodidad, uso previsto, presupuesto y posible tratamiento fiscal aplicable según tu situación.',
        individual:    'Has indicado que buscas un seguro médico privado para ti. Conviene revisar tu edad, uso médico previsto, presupuesto, hospitalización y preferencia respecto a copagos.',
        with_hosp:     'Has indicado que quieres valorar una cobertura más completa. Esta ruta puede interesarte si buscas consultas, especialistas, pruebas, seguimiento y hospitalización privada según condiciones de la póliza.',
        without_hosp:  'Has indicado que quieres complementar la sanidad pública o que no necesitas necesariamente hospitalización privada. Esta ruta puede ayudarte a valorar consultas, especialistas, pruebas o seguimiento privado, manteniendo la sanidad pública como base.',
        no_copay:      'Has indicado que prefieres no pagar copagos por cada consulta o servicio incluido. Esta modalidad suele encajar cuando buscas previsibilidad y tranquilidad en el uso del seguro.',
        low_copay:     'Has indicado que podrías aceptar pequeños importes al usar algunos servicios a cambio de una cuota más ajustada. Esta modalidad suele equilibrar precio y uso.',
        high_copay:    'Has indicado que priorizas una cuota mensual más baja y aceptarías copagos más altos si usas servicios. Puede encajar si prevés usar poco el seguro.',
        comparison:    'Tus respuestas indican que conviene comparar varias opciones antes de decidir. Puede haber dudas sobre hospitalización, copagos, presupuesto, edad, compañía o necesidades concretas.'
      },

      review: {
        disability:    'Edad, situación médica, necesidades específicas, hospitalización, copagos, límites de contratación, posibles exclusiones y opciones disponibles por compañía.',
        international: 'Requisitos del trámite, fecha de efecto, modalidad, copagos, hospitalización si aplica, documentación necesaria y compañía adecuada.',
        senior:        'Hospitalización disponible, opción sin hospitalización para complementar la sanidad pública, modalidad con o sin copago, límites de edad, condiciones y servicios digitales si son relevantes.',
        children:      'Seguro familiar, modalidad sin copago o copago bajo, hospitalización, cuadro médico, dental ampliado si aplica y servicios digitales.',
        family:        'Modalidad sin copago o copago bajo, cobertura con o sin hospitalización, complemento dental ampliado y servicios digitales si son importantes para la familia.',
        self_employed: 'Copago bajo, sin copago o copago alto según uso, cobertura con o sin hospitalización, servicios digitales y posible tratamiento fiscal aplicable.',
        individual:    'Seguro completo con hospitalización, seguro sin hospitalización, sin copago, copago bajo o copago alto según tu situación.',
        with_hosp:     'Modalidad de copago, edad, ciudad, cuadro médico, condiciones, dental ampliado y servicios digitales si son relevantes.',
        without_hosp:  'Disponibilidad por edad, compañía, modalidad de copagos, servicios incluidos y presupuesto.',
        no_copay:      'Hospitalización, edad, presupuesto, número de personas y compañía.',
        low_copay:     'Importes de copago, servicios incluidos sin coste adicional si los hubiera, uso esperado y presupuesto.',
        high_copay:    'Importes de copago, uso médico esperado, servicios incluidos, hospitalización y presupuesto.',
        comparison:    'Perfil, edad, ciudad, hospitalización, modalidad de copagos, póliza actual, vencimiento, dental ampliado y servicios digitales.'
      },

      next_step: {
        disability:    'Altiva Salud puede revisar el caso contigo de forma personalizada y sin compromiso.',
        international: 'Altiva Salud puede orientarte para evitar contratar una póliza que no encaje con tu situación.',
        senior:        'Altiva Salud puede ayudarte a comparar opciones senior entre distintas compañías.',
        default:       'Altiva Salud puede orientarte de forma personalizada y sin compromiso.'
      },

      cta_label: {
        disability:    'Quiero orientación personalizada',
        international: 'Quiero orientación para extranjeros o estudiantes',
        senior:        'Quiero orientación senior',
        children:      'Quiero orientación para mis hijos',
        family:        'Quiero presupuesto familiar',
        self_employed: 'Quiero orientación para autónomos',
        individual:    'Quiero orientación como particular',
        with_hosp:     'Quiero comparar seguros completos',
        without_hosp:  'Quiero valorar seguros sin hospitalización',
        no_copay:      'Quiero comparar seguros sin copago',
        low_copay:     'Quiero comparar seguros con copago bajo',
        high_copay:    'Quiero comparar opciones con cuota ajustada',
        comparison:    'Quiero mi comparativa personalizada'
      },

      add_digital: 'Preferencia adicional detectada: Te interesa que la póliza incluya buenos servicios digitales, videoconsulta o atención médica online. Esto no sustituye toda la atención médica presencial, pero puede ayudarte a resolver consultas, orientación médica o seguimiento de forma más cómoda, según la compañía y el producto.',
      add_dental:  'Preferencia adicional detectada: Te interesa valorar un complemento dental ampliado. La cobertura dental básica está incluida, pero algunas compañías permiten añadir servicios dentales más amplios o descuentos en tratamientos.',
      add_autonomo:'Nota adicional: Como autónomo/a, conviene revisar opciones de seguro médico privado particular y el posible tratamiento fiscal aplicable según tu situación.',
      add_policy:  'Nota adicional: Has indicado que ya tienes seguro médico privado. Conviene revisar el vencimiento o renovación de tu póliza actual para comparar alternativas con tiempo.'
    },

    en: {
      hero_badge:    'Altiva Salud · Spain',
      hero_h1:       'Altiva Salud Private Health Insurance Diagnosis in Spain',
      hero_subtitle: 'Answer and discover the private health insurance that best fits you.',
      hero_support:  'You do not need to know about insurance. We ask simple questions and give you clear guidance so you can compare options with confidence.',
      hero_cta:      'Start diagnosis',
      hero_micro:    'Estimated time: 2 minutes.',
      progress:      'Step {current} of {total}',
      back:          '← Back',
      next:          'Continue',
      sidebar_title: 'Your diagnosis is being built',
      sidebar_empty: 'Your answers will appear here.',

      s1_label: 'Language',
      s1_q:     'Which language would you like to use?',
      s1_o1:    'Español',
      s1_o2:    'English',

      s2_label: 'Profile',
      s2_q:     'Who are you looking for health insurance for?',
      s2_o1:    'For myself, as a private individual',
      s2_o2:    'I am self-employed and want to consider private health insurance for myself',
      s2_o3:    'For my partner or family',
      s2_o4:    'For my children',
      s2_o5:    'For my mother, father, or an elderly person',
      s2_o6:    'For a person with a disability or special needs',
      s2_o6m:   'This may be for you or for a family member. This case requires personalized guidance.',
      s2_o7:    'To study, live, or reside in Spain',
      s2_o8:    'I am not sure',

      s3_label: 'Main need',
      s3_q:     'What do you mainly need?',
      s3_o1:    'Private consultations and specialists',
      s3_o2:    'Medical tests and follow-up',
      s3_o3:    'Peace of mind for my family',
      s3_o4:    'To complement the public healthcare system',
      s3_o5:    'Health insurance for residency, visa, or studies',
      s3_o6:    'Digital services, video consultation, or online medical care',
      s3_o6m:   'This is not a digital-only policy. This answer helps us identify insurers and products with better online services, video consultations, or remote medical support.',
      s3_o7:    'To compare price and coverage',
      s3_o8:    'I am not sure and need guidance',

      s4_label: 'Hospitalization',
      s4_q:     'Would you like to include private hospitalization if there are options available for your age and situation?',
      s4_o1:    'Yes, I want to consider more complete coverage with hospitalization',
      s4_o2:    'Not necessarily, I want to complement the public healthcare system',
      s4_o3:    'It depends on the price and conditions',
      s4_o4:    'I am not sure and need guidance',

      s5_label:  'Copayments',
      s5_q:      'When you use the insurance, what would you prefer regarding copayments?',
      s5_clarif: 'Copayments are small amounts you may pay when using certain medical services, depending on the plan. This question is not about paying monthly or annually.',
      s5_o1:     'Not paying copayments for each included consultation or service',
      s5_o2:     'Paying small copayments when using certain services',
      s5_o3:     'Paying a lower monthly premium and accepting higher copayments if I use services',
      s5_o4:     'I am not sure and would like the difference explained',

      s6_label:  'Dental',
      s6_q:      'Basic dental coverage is included. Would you like to consider an extended dental add-on?',
      s6_clarif: 'Basic dental coverage is included. Depending on the insurer and product, you may also consider an extended dental add-on with more services and discounts.',
      s6_o1:     'Yes, I want to consider an extended dental add-on',
      s6_o2:     'No, the included basic dental coverage is enough',
      s6_o3:     'It depends on the price',
      s6_o4:     'I am not sure and would like the difference explained',

      s7a_label: 'People to insure',
      s7a_q:     'How many people do you want to insure?',
      s7a_o1:    '1',
      s7a_o2:    '2',
      s7a_o3:    '3',
      s7a_o4:    '4 or more',
      s7a_o5:    'I am not sure',

      s7b_label: 'Main age',
      s7b_q:     'Approximate age of the main person to be insured',
      s7b_micro: 'If you are looking for insurance for your mother, father, child, or someone under your care, select their approximate age.',
      s7b_o1:    'Under 18',
      s7b_o2:    '18–35',
      s7b_o3:    '36–50',
      s7b_o4:    '51–59',
      s7b_o5:    '60–69',
      s7b_o6:    '70 or older',

      s8_label:  'Current policy',
      s8_q:      'Do you currently have private health insurance?',
      s8_o1:     'Yes',
      s8_o2:     'No',
      s8_o3:     'I am not sure',
      s8_q2:     'When does your current policy expire or renew?',
      s8_r1:     'In less than 30 days',
      s8_r2:     'In 1–3 months',
      s8_r3:     'In 3–6 months',
      s8_r4:     'In more than 6 months',
      s8_r5:     'I do not remember the exact date',
      s8_ins:    'Current insurer (optional)',
      s8_ins_ph: 'Select or type',

      s9_label: 'Budget and timeline',
      s9_q1:    'What would you prefer to prioritize?',
      s9_o1:    'I am looking for the most affordable option',
      s9_o2:    'I can consider a balanced option',
      s9_o3:    'I prioritize coverage and peace of mind',
      s9_o4:    'I would prefer guidance',
      s9_q2:    'When would you like to compare or take out insurance?',
      s9_t1:    'As soon as possible',
      s9_t2:    'This month',
      s9_t3:    'I am comparing without urgency',
      s9_t4:    'I only want information',

      gate_title: 'Your diagnosis is almost ready.',
      gate_text:  'Leave your details to see the result and, if you wish, receive personalized guidance from Altiva Salud.',
      f_name:     'Name',
      f_phone:    'Phone / WhatsApp',
      f_email:    'Email',
      f_city:     'City or province',
      f_contact:  'Preferred contact method',
      f_wa:       'WhatsApp',
      f_call:     'Call',
      f_mail:     'Email',
      f_privacy:  'I accept the <a href="{url}" target="_blank" rel="noopener">privacy policy</a> and authorize Altiva Salud to contact me to provide guidance on private health insurance, based on the information submitted in this diagnosis.',
      f_submit:   'See my diagnosis',
      f_err_req:  'Required field.',
      f_err_email:'Enter a valid email.',
      f_err_phone:'Enter a valid phone number.',
      f_err_priv: 'You must accept the privacy policy to continue.',

      res_badge:   'Your orientative diagnosis',
      res_score:   'Lead score: {score}',
      res_why:     'Why',
      res_review:  'Worth reviewing',
      res_next:    'Next step',
      res_wa:      'Talk to Altiva Salud on WhatsApp',
      res_restart: 'Start the diagnosis again',
      res_disc:    'This diagnosis is orientative and does not constitute an offer of insurance or guarantee acceptance by any insurer.',

      routes: {
        disability:    'Personalized guidance route for disability or special needs.',
        international: 'Route for foreigners, international students, or residents in Spain.',
        senior:        'Senior route with personalized guidance.',
        children:      'Route for children and pediatrics.',
        family:        'Family health insurance route.',
        self_employed: 'Self-employed private health insurance route.',
        individual:    'Private individual route.',
        with_hosp:     'Complete private health insurance route with hospitalization.',
        without_hosp:  'Private health insurance route without hospitalization to complement the public healthcare system.',
        no_copay:      'No copayment plan.',
        low_copay:     'Low copayment plan.',
        high_copay:    'High copayment plan.',
        comparison:    'Personalized comparison.'
      },

      why: {
        disability:    'You indicated that you are looking for coverage for a person with a disability, special needs, or a situation that requires individual review. In these cases it is not appropriate to recommend an automatic policy.',
        international: 'You indicated that you need insurance to study, live, reside, or complete a procedure in Spain. In these cases price alone is not enough: documentation, dates, certificates, requirements, and policy conditions must also be reviewed.',
        senior:        'You indicated that you are looking for coverage for an elderly person or that the main age exceeds 60 years. In these cases it is advisable to review options with and without hospitalization depending on contracting age, insurer, conditions, and budget.',
        children:      'You indicated that you are looking for coverage for your children or that the main person to insure is a minor. In these cases pediatrics, specialists, emergencies, tests, copayments, and predictability are usually important.',
        family:        'You indicated that you are looking for coverage for several people, a partner, or a family. In these cases it is advisable to review intended use, ages, pediatrics, copayments, hospitalization, and family budget.',
        self_employed: 'You indicated that you are self-employed and want to consider private health insurance for yourself. It is advisable to review coverage, convenience, intended use, budget, and any applicable tax treatment.',
        individual:    'You indicated that you are looking for private health insurance for yourself. It is advisable to review your age, intended medical use, budget, hospitalization, and copayment preference.',
        with_hosp:     'You indicated that you want to consider more complete coverage. This route may interest you if you are looking for consultations, specialists, tests, follow-up, and private hospitalization according to policy conditions.',
        without_hosp:  'You indicated that you want to complement the public healthcare system or that private hospitalization is not strictly necessary. This route can help you consider private consultations, specialists, tests, or follow-up while keeping the public health system as your base.',
        no_copay:      'You indicated that you prefer not to pay copayments for each included consultation or service. This plan usually fits when you are looking for predictability and peace of mind in your insurance use.',
        low_copay:     'You indicated that you could accept small amounts when using certain services in exchange for a lower premium. This plan usually balances price and use.',
        high_copay:    'You indicated that you prioritize a lower monthly premium and would accept higher copayments if you use services. This may fit if you expect to use the insurance infrequently.',
        comparison:    'Your answers suggest that it is worth comparing several options before deciding. There may be questions about hospitalization, copayments, budget, age, insurer, or specific needs.'
      },

      review: {
        disability:    'Age, medical situation, specific needs, hospitalization, copayments, contracting limits, possible exclusions, and available options by insurer.',
        international: 'Procedure requirements, effective date, plan type, copayments, hospitalization if applicable, required documentation, and suitable insurer.',
        senior:        'Available hospitalization, option without hospitalization to complement the public system, copayment plan, age limits, conditions, and digital services if relevant.',
        children:      'Family insurance, no copayment or low copayment plan, hospitalization, medical network, extended dental if applicable, and digital services.',
        family:        'No copayment or low copayment plan, coverage with or without hospitalization, extended dental add-on, and digital services if important for the family.',
        self_employed: 'Low, no, or high copayment depending on use, coverage with or without hospitalization, digital services, and applicable tax treatment.',
        individual:    'Complete insurance with hospitalization, insurance without hospitalization, no copayment, low copayment, or high copayment depending on your situation.',
        with_hosp:     'Copayment type, age, city, medical network, conditions, extended dental, and digital services if relevant.',
        without_hosp:  'Availability by age, insurer, copayment plan, included services, and budget.',
        no_copay:      'Hospitalization, age, budget, number of people, and insurer.',
        low_copay:     'Copayment amounts, services included at no extra cost if any, expected use, and budget.',
        high_copay:    'Copayment amounts, expected medical use, included services, hospitalization, and budget.',
        comparison:    'Profile, age, city, hospitalization, copayment plan, current policy, renewal date, extended dental, and digital services.'
      },

      next_step: {
        disability:    'Altiva Salud can review your case on a personalized and non-binding basis.',
        international: 'Altiva Salud can guide you to avoid taking out a policy that does not fit your situation.',
        senior:        'Altiva Salud can help you compare senior options from different insurers.',
        default:       'Altiva Salud can guide you on a personalized and non-binding basis.'
      },

      cta_label: {
        disability:    'I want personalized guidance',
        international: 'I want guidance for foreigners or students',
        senior:        'I want senior guidance',
        children:      'I want guidance for my children',
        family:        'I want a family quote',
        self_employed: 'I want guidance for self-employed',
        individual:    'I want guidance as a private individual',
        with_hosp:     'I want to compare complete insurance',
        without_hosp:  'I want to consider insurance without hospitalization',
        no_copay:      'I want to compare no copayment insurance',
        low_copay:     'I want to compare low copayment insurance',
        high_copay:    'I want to compare affordable premium options',
        comparison:    'I want my personalized comparison'
      },

      add_digital: 'Additional preference detected: You are interested in policies with strong digital services, video consultations, or online medical care. This does not replace all in-person medical care, but it may help you solve questions, receive medical guidance, or follow up more conveniently, depending on the insurer and product.',
      add_dental:  'Additional preference detected: You are interested in considering an extended dental add-on. Basic dental coverage is included, but some insurers allow you to add broader dental services or discounts on treatments.',
      add_autonomo:'Additional note: As a self-employed person, it may be worth reviewing private health insurance options and the possible tax treatment applicable to your situation.',
      add_policy:  'Additional note: You indicated that you already have private health insurance. It is useful to review your current policy renewal or expiration date so you can compare alternatives in time.'
    }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  function t(key) {
    var lang = state.lang || 'es';
    return (T[lang] && T[lang][key] !== undefined) ? T[lang][key] : (T['es'][key] || key);
  }

  function tr(obj) {
    var lang = state.lang || 'es';
    return T[lang][obj] || T['es'][obj] || {};
  }

  function trackEvent(eventName, data) {
    window.dataLayer = window.dataLayer || [];
    var payload = { event: eventName };
    if (data) {
      for (var k in data) { if (data.hasOwnProperty(k)) payload[k] = data[k]; }
    }
    window.dataLayer.push(payload);
  }

  function getUrlParam(name) {
    var url   = window.location.search;
    var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)');
    var res   = regex.exec(url);
    if (!res) return '';
    if (!res[2]) return '';
    return decodeURIComponent(res[2].replace(/\+/g, ' '));
  }

  function captureUtms() {
    state.utm.utm_source   = getUrlParam('utm_source');
    state.utm.utm_medium   = getUrlParam('utm_medium');
    state.utm.utm_campaign = getUrlParam('utm_campaign');
    state.utm.utm_content  = getUrlParam('utm_content');
    state.partner          = getUrlParam('partner');
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls)  e.className   = cls;
    if (html) e.innerHTML   = html;
    return e;
  }

  function btn(text, cls, cb) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'as-btn ' + cls;
    b.innerHTML = text;
    b.addEventListener('click', cb);
    return b;
  }

  // ── Scoring ────────────────────────────────────────────────────────────────
  function getEmptyScores() {
    return {
      particular_score:         0,
      self_employed_score:      0,
      family_score:             0,
      children_score:           0,
      senior_score:             0,
      special_needs_score:      0,
      international_score:      0,
      hospitalization_score:    0,
      no_hospitalization_score: 0,
      no_copay_score:           0,
      low_copay_score:          0,
      high_copay_score:         0,
      digital_services_score:   0,
      extended_dental_score:    0,
      specialists_score:        0,
      medical_tests_score:      0,
      basic_dental_score:       0,
      advisory_score:           0,
      price_sensitive_score:    0,
      lead_score_altiva:        0
    };
  }

  function resetScores() {
    state.scores = getEmptyScores();
  }

  function addScore(scoreKey, value) {
    if (state.scores.hasOwnProperty(scoreKey)) {
      state.scores[scoreKey] += value;
    }
  }

  function calculateScores() {
    resetScores();
    var a = state.answers;

    // Profile
    var profileMap = {
      individual_private:           [['particular_score', 5]],
      self_employed:                [['self_employed_score', 8], ['lead_score_altiva', 8]],
      family:                       [['family_score', 8]],
      children_pediatrics:          [['children_score', 8], ['family_score', 5]],
      senior_parent_elder:          [['senior_score', 8], ['advisory_score', 5]],
      disability_or_special_needs:  [['special_needs_score', 10], ['advisory_score', 10]],
      international_residence_students: [['international_score', 10], ['lead_score_altiva', 10]],
      unknown:                      [['advisory_score', 5]]
    };
    if (a.insurance_profile && profileMap[a.insurance_profile]) {
      profileMap[a.insurance_profile].forEach(function(pair) { addScore(pair[0], pair[1]); });
    }

    // Need
    var needMap = {
      specialists_consultations: [],
      medical_tests_followup:    [],
      family_peace:              [['family_score', 5], ['no_copay_score', 3]],
      public_private_complement: [['no_hospitalization_score', 5]],
      visa_residence_students:   [['international_score', 10], ['lead_score_altiva', 10]],
      digital_health_services:   [['digital_services_score', 6], ['advisory_score', 2]],
      price_coverage_comparison: [['price_sensitive_score', 4], ['advisory_score', 3]],
      unknown:                   [['advisory_score', 5]]
    };
    if (a.insurance_interest && needMap[a.insurance_interest]) {
      needMap[a.insurance_interest].forEach(function(pair) { addScore(pair[0], pair[1]); });
    }

    // Hospitalization
    var hospMap = {
      with_hospitalization:                   [['hospitalization_score', 6]],
      without_hospitalization_public_complement: [['no_hospitalization_score', 6]],
      depends_on_price_conditions:            [['price_sensitive_score', 3], ['advisory_score', 3]],
      unknown:                                [['advisory_score', 5]]
    };
    if (a.hospitalization_preference && hospMap[a.hospitalization_preference]) {
      hospMap[a.hospitalization_preference].forEach(function(pair) { addScore(pair[0], pair[1]); });
    }

    // Copay
    var copayMap = {
      no_copay:  [['no_copay_score', 6]],
      low_copay: [['low_copay_score', 6]],
      high_copay:[['high_copay_score', 6], ['price_sensitive_score', 3]],
      unknown:   [['advisory_score', 5]]
    };
    if (a.service_payment_preference && copayMap[a.service_payment_preference]) {
      copayMap[a.service_payment_preference].forEach(function(pair) { addScore(pair[0], pair[1]); });
    }

    // Dental
    var dentalMap = {
      extended_dental:       [['extended_dental_score', 5]],
      basic_included_enough: [],
      depends_on_price:      [['price_sensitive_score', 3], ['advisory_score', 2]],
      unknown:               [['advisory_score', 4]]
    };
    if (a.dental_addon_interest && dentalMap[a.dental_addon_interest]) {
      dentalMap[a.dental_addon_interest].forEach(function(pair) { addScore(pair[0], pair[1]); });
    }

    // People + age
    if (a.people_to_insure === '3')      addScore('family_score', 5);
    if (a.people_to_insure === '4_plus') addScore('family_score', 8);
    if (a.main_age_range === 'under_18') addScore('children_score', 5);
    if (a.main_age_range === '60_69')    { addScore('senior_score', 8); addScore('advisory_score', 5); }
    if (a.main_age_range === '70_plus')  { addScore('senior_score', 10); addScore('advisory_score', 8); }

    // Current policy
    if (a.has_current_policy === 'yes') addScore('lead_score_altiva', 5);
    var renewalMap = {
      under_30_days: 20, '1_3_months': 15, '3_6_months': 10, over_6_months: 5
    };
    if (a.current_policy_renewal_window && renewalMap[a.current_policy_renewal_window]) {
      addScore('lead_score_altiva', renewalMap[a.current_policy_renewal_window]);
    }
    if (a.current_insurer && a.current_insurer !== 'none') addScore('lead_score_altiva', 5);

    // Budget + timeline
    var budgetMap = {
      most_affordable:       [['price_sensitive_score', 5], ['high_copay_score', 3], ['no_hospitalization_score', 2]],
      balanced_option:       [['low_copay_score', 4]],
      coverage_peace_priority: [['no_copay_score', 4], ['hospitalization_score', 3]],
      needs_guidance:        [['advisory_score', 5]]
    };
    if (a.budget_priority && budgetMap[a.budget_priority]) {
      budgetMap[a.budget_priority].forEach(function(pair) { addScore(pair[0], pair[1]); });
    }
    var timelineMap = { asap: 20, this_month: 10, researching: 5, information_only: -5 };
    if (a.purchase_timeline && timelineMap[a.purchase_timeline] !== undefined) {
      addScore('lead_score_altiva', timelineMap[a.purchase_timeline]);
    }
  }

  // ── Resultado ──────────────────────────────────────────────────────────────
  function getRecommendedRoute() {
    var a = state.answers;
    var s = state.scores;

    // Prioridad fija
    if (a.insurance_profile === 'disability_or_special_needs') return 'disability';
    if (a.insurance_profile === 'international_residence_students' || a.insurance_interest === 'visa_residence_students') return 'international';
    if (a.insurance_profile === 'senior_parent_elder' || a.main_age_range === '60_69' || a.main_age_range === '70_plus') return 'senior';
    if (a.insurance_profile === 'children_pediatrics' || a.main_age_range === 'under_18') return 'children';
    if (a.insurance_profile === 'family' || a.people_to_insure === '3' || a.people_to_insure === '4_plus') return 'family';
    if (a.insurance_profile === 'self_employed') return 'self_employed';

    // Score-based
    var scored = [
      { route: 'individual',    score: s.particular_score },
      { route: 'with_hosp',     score: s.hospitalization_score },
      { route: 'without_hosp',  score: s.no_hospitalization_score },
      { route: 'no_copay',      score: s.no_copay_score },
      { route: 'low_copay',     score: s.low_copay_score },
      { route: 'high_copay',    score: s.high_copay_score }
    ];
    scored.sort(function(a,b) { return b.score - a.score; });
    if (scored[0].score > 0) return scored[0].route;
    return 'comparison';
  }

  function getSecondaryRecommendations() {
    var recs = [];
    var a = state.answers;
    if (a.insurance_interest === 'digital_health_services' || state.scores.digital_services_score > 0) recs.push('digital');
    if (a.dental_addon_interest === 'extended_dental') recs.push('dental');
    if (a.insurance_profile === 'self_employed') recs.push('autonomo');
    if (a.has_current_policy === 'yes') recs.push('policy');
    return recs;
  }

  function buildDiagnosticSummary(route, recs) {
    var a = state.answers;
    var lines = [
      'Diagnóstico Altiva Salud de Seguro Médico Privado en España',
      '',
      'Idioma: '                 + (a.preferred_language || ''),
      'Perfil: '                 + (a.insurance_profile || ''),
      'Necesidad principal: '    + (a.insurance_interest || ''),
      'Hospitalización: '        + (a.hospitalization_preference || ''),
      'Copagos / uso: '          + (a.service_payment_preference || ''),
      'Dental: '                 + (a.dental_addon_interest || ''),
      'Personas a asegurar: '    + (a.people_to_insure || ''),
      'Edad principal: '         + (a.main_age_range || ''),
      'Seguro actual: '          + (a.has_current_policy || ''),
      'Vencimiento/renovación: ' + (a.current_policy_renewal_window || ''),
      'Compañía actual: '        + (a.current_insurer || ''),
      'Presupuesto: '            + (a.budget_priority || ''),
      'Plazo: '                  + (a.purchase_timeline || ''),
      'Ciudad: '                 + (a.city_or_province || ''),
      'Ruta recomendada: '       + route,
      'Recomendaciones extra: '  + recs.join(', '),
      'Partner: '                + (state.partner || ''),
      'UTM source: '             + (state.utm.utm_source || ''),
      'UTM medium: '             + (state.utm.utm_medium || ''),
      'UTM campaign: '           + (state.utm.utm_campaign || ''),
      'Lead score: '             + state.scores.lead_score_altiva
    ];
    return lines.join('\n');
  }

  // ── Sidebar ────────────────────────────────────────────────────────────────
  function updateSidebar(sidebarEl) {
    if (!sidebarEl) return;
    var a      = state.answers;
    var lang   = state.lang;
    var labels = {
      insurance_profile:     { es: 'Perfil',         en: 'Profile' },
      insurance_interest:    { es: 'Necesidad',       en: 'Need' },
      hospitalization_preference: { es: 'Hospitalización', en: 'Hospitalization' },
      service_payment_preference: { es: 'Copagos',    en: 'Copayments' },
      people_to_insure:      { es: 'Personas',        en: 'People' },
      main_age_range:        { es: 'Edad',            en: 'Age' },
      budget_priority:       { es: 'Presupuesto',     en: 'Budget' }
    };
    var html = '<h3>' + t('sidebar_title') + '</h3>';
    var hasData = false;
    for (var key in labels) {
      if (a[key]) {
        hasData = true;
        html += '<div class="as-sidebar-item"><strong>' + (labels[key][lang] || labels[key]['es']) + '</strong>' + a[key] + '</div>';
      }
    }
    if (!hasData) html += '<p style="font-size:13px;color:var(--as-grey)">' + t('sidebar_empty') + '</p>';
    sidebarEl.innerHTML = html;
  }

  // ── Render: Hero ──────────────────────────────────────────────────────────
  function renderHero() {
    var wrap = el('div', 'as-screen-hero');
    var card = el('div', 'as-hero-card as-hero-card-v2');

    var layout = el('div', 'as-hero-layout');
    var content = el('div', 'as-hero-content');
    content.innerHTML = '<div class="as-hero-badge">' + t('hero_badge') + '</div>' +
      '<h1>' + t('hero_h1') + '</h1>' +
      '<p class="as-subtitle">' + t('hero_subtitle') + '</p>' +
      '<p class="as-support-text">' + t('hero_support') + '</p>' +
      '<div class="as-hero-proof">' +
        '<span>' + (state.lang === 'en' ? 'Private individual' : 'Particular') + '</span>' +
        '<span>' + (state.lang === 'en' ? 'Family' : 'Familia') + '</span>' +
        '<span>' + (state.lang === 'en' ? 'Senior' : 'Senior') + '</span>' +
        '<span>' + (state.lang === 'en' ? 'Foreigners' : 'Extranjeros') + '</span>' +
      '</div>';

    var actions = el('div', 'as-hero-actions');
    var startBtn = btn(t('hero_cta'), 'as-btn-hero', function() {
      trackEvent('diagnostic_started', { lang: state.lang });
      goToStep(1);
    });
    actions.appendChild(startBtn);
    actions.appendChild(el('p', 'as-microcopy', t('hero_micro')));
    content.appendChild(actions);

    var panel = el('aside', 'as-hero-panel');
    panel.setAttribute('aria-label', state.lang === 'en' ? 'Diagnostic summary' : 'Resumen del diagnóstico');
    panel.innerHTML =
      '<div class="as-panel-icon">✓</div>' +
      '<h2>' + (state.lang === 'en' ? 'What you will receive' : 'Qué recibirás') + '</h2>' +
      '<ul>' +
        '<li>' + (state.lang === 'en' ? 'An orientative insurance route' : 'Una ruta orientativa de seguro') + '</li>' +
        '<li>' + (state.lang === 'en' ? 'Copay, hospitalization and dental guidance' : 'Orientación sobre copagos, hospitalización y dental') + '</li>' +
        '<li>' + (state.lang === 'en' ? 'Personalized follow-up from Altiva Salud' : 'Acompañamiento personalizado de Altiva Salud') + '</li>' +
      '</ul>' +
      '<div class="as-panel-mini">' +
        '<strong>' + (state.lang === 'en' ? 'Estimated time' : 'Tiempo estimado') + '</strong>' +
        '<span>' + (state.lang === 'en' ? '2 minutes · No obligation' : '2 minutos · Sin compromiso') + '</span>' +
      '</div>';

    layout.appendChild(content);
    layout.appendChild(panel);
    card.appendChild(layout);
    wrap.appendChild(card);
    return wrap;
  }
  function renderProgressBar(current, total) {
    var pct  = Math.round((current / total) * 100);
    var wrap = el('div', 'as-progress-bar');
    var fill = el('div', 'as-progress-fill');
    fill.style.width = pct + '%';
    wrap.appendChild(fill);
    var label = el('div', 'as-wrap');
    label.appendChild(el('p', 'as-progress-label', t('progress').replace('{current}', current).replace('{total}', total)));
    var outer = document.createDocumentFragment();
    outer.appendChild(wrap);
    outer.appendChild(label);
    return outer;
  }

  // ── Render: Option buttons ─────────────────────────────────────────────────
  function renderOptions(options, fieldName, callback) {
    var wrap = el('div', 'as-options');
    options.forEach(function(opt, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'as-option';
      if (state.answers[fieldName] === opt.value) b.classList.add('is-selected');
      b.setAttribute('data-value', opt.value);
      b.setAttribute('aria-pressed', state.answers[fieldName] === opt.value ? 'true' : 'false');

      var icon = el('span', 'as-option-icon', String.fromCharCode(65 + i));
      var textWrap = el('span', 'as-option-text');
      textWrap.textContent = opt.label;
      if (opt.micro) {
        var micro = el('span', 'as-option-microcopy', opt.micro);
        textWrap.appendChild(micro);
      }
      b.appendChild(icon);
      b.appendChild(textWrap);

      b.addEventListener('click', function() {
        wrap.querySelectorAll('.as-option').forEach(function(x) {
          x.classList.remove('is-selected');
          x.setAttribute('aria-pressed', 'false');
        });
        b.classList.add('is-selected');
        b.setAttribute('aria-pressed', 'true');
        state.answers[fieldName] = opt.value;
        if (callback) callback(opt.value);
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  // ── Step definitions ───────────────────────────────────────────────────────
  function buildStep(stepNum, sidebar) {
    var lang = state.lang;
    var main = el('div', 'as-screen-step');

    // Wrapper layout
    var layout = el('div', 'as-step-layout');
    var col    = el('div', 'as-step-main');

    function makeHeader(label, question, clarif) {
      var h = el('div', 'as-step-header');
      h.appendChild(el('div', 'as-step-label', label));
      h.appendChild(el('h2', 'as-step-question', question));
      if (clarif) h.appendChild(el('div', 'as-step-clarification', clarif));
      return h;
    }

    function makeNav(onBack, canContinue) {
      var nav = el('div', 'as-nav');
      if (stepNum > 1) {
        nav.appendChild(btn(t('back'), 'as-btn-secondary', function() {
          goToStep(stepNum - 1);
        }));
      }
      var continueBtn = btn(t('next'), 'as-btn-primary', function() {
        if (canContinue && !canContinue()) return;
        trackStepEvent(stepNum);
        goToStep(stepNum + 1);
      });
      nav.appendChild(continueBtn);
      return nav;
    }

    // ── Paso 1 — Idioma ──
    if (stepNum === 1) {
      col.appendChild(makeHeader(t('s1_label'), t('s1_q')));
      var opts1 = [
        { value: 'es', label: t('s1_o1') },
        { value: 'en', label: t('s1_o2') }
      ];
      col.appendChild(renderOptions(opts1, 'preferred_language', function(val) {
        state.lang = val;
        state.answers.preferred_language = val;
        trackEvent('language_selected', { language: val });
        // re-render everything in new language
        renderApp();
        goToStep(2);
      }));
      col.appendChild(makeNav());
    }

    // ── Paso 2 — Perfil ──
    else if (stepNum === 2) {
      col.appendChild(makeHeader(t('s2_label'), t('s2_q')));
      var opts2 = [
        { value: 'individual_private',            label: t('s2_o1') },
        { value: 'self_employed',                 label: t('s2_o2') },
        { value: 'family',                        label: t('s2_o3') },
        { value: 'children_pediatrics',           label: t('s2_o4') },
        { value: 'senior_parent_elder',           label: t('s2_o5') },
        { value: 'disability_or_special_needs',   label: t('s2_o6'), micro: t('s2_o6m') },
        { value: 'international_residence_students', label: t('s2_o7') },
        { value: 'unknown',                       label: t('s2_o8') }
      ];
      col.appendChild(renderOptions(opts2, 'insurance_profile', function(v) {
        trackEvent('profile_selected', { profile: v });
        updateSidebar(sidebar);
      }));
      col.appendChild(makeNav(null, function() {
        return !!state.answers.insurance_profile;
      }));
    }

    // ── Paso 3 — Necesidad ──
    else if (stepNum === 3) {
      col.appendChild(makeHeader(t('s3_label'), t('s3_q')));
      var opts3 = [
        { value: 'specialists_consultations', label: t('s3_o1') },
        { value: 'medical_tests_followup',    label: t('s3_o2') },
        { value: 'family_peace',              label: t('s3_o3') },
        { value: 'public_private_complement', label: t('s3_o4') },
        { value: 'visa_residence_students',   label: t('s3_o5') },
        { value: 'digital_health_services',   label: t('s3_o6'), micro: t('s3_o6m') },
        { value: 'price_coverage_comparison', label: t('s3_o7') },
        { value: 'unknown',                   label: t('s3_o8') }
      ];
      col.appendChild(renderOptions(opts3, 'insurance_interest', function(v) {
        trackEvent('need_selected', { need: v });
        updateSidebar(sidebar);
      }));
      col.appendChild(makeNav(null, function() { return !!state.answers.insurance_interest; }));
    }

    // ── Paso 4 — Hospitalización ──
    else if (stepNum === 4) {
      col.appendChild(makeHeader(t('s4_label'), t('s4_q')));
      var opts4 = [
        { value: 'with_hospitalization',                    label: t('s4_o1') },
        { value: 'without_hospitalization_public_complement', label: t('s4_o2') },
        { value: 'depends_on_price_conditions',             label: t('s4_o3') },
        { value: 'unknown',                                 label: t('s4_o4') }
      ];
      col.appendChild(renderOptions(opts4, 'hospitalization_preference', function(v) {
        trackEvent('hospitalization_answered', { choice: v });
        updateSidebar(sidebar);
      }));
      col.appendChild(makeNav(null, function() { return !!state.answers.hospitalization_preference; }));
    }

    // ── Paso 5 — Copagos ──
    else if (stepNum === 5) {
      col.appendChild(makeHeader(t('s5_label'), t('s5_q'), t('s5_clarif')));
      var opts5 = [
        { value: 'no_copay',   label: t('s5_o1') },
        { value: 'low_copay',  label: t('s5_o2') },
        { value: 'high_copay', label: t('s5_o3') },
        { value: 'unknown',    label: t('s5_o4') }
      ];
      col.appendChild(renderOptions(opts5, 'service_payment_preference', function(v) {
        trackEvent('copay_answered', { choice: v });
        updateSidebar(sidebar);
      }));
      col.appendChild(makeNav(null, function() { return !!state.answers.service_payment_preference; }));
    }

    // ── Paso 6 — Dental ──
    else if (stepNum === 6) {
      col.appendChild(makeHeader(t('s6_label'), t('s6_q'), t('s6_clarif')));
      var opts6 = [
        { value: 'extended_dental',       label: t('s6_o1') },
        { value: 'basic_included_enough', label: t('s6_o2') },
        { value: 'depends_on_price',      label: t('s6_o3') },
        { value: 'unknown',               label: t('s6_o4') }
      ];
      col.appendChild(renderOptions(opts6, 'dental_addon_interest', function(v) {
        trackEvent('dental_answered', { choice: v });
      }));
      col.appendChild(makeNav(null, function() { return !!state.answers.dental_addon_interest; }));
    }

    // ── Paso 7 — Personas + Edad ──
    else if (stepNum === 7) {
      col.appendChild(makeHeader(t('s7a_label'), t('s7a_q')));
      var opts7a = [
        { value: '1',       label: t('s7a_o1') },
        { value: '2',       label: t('s7a_o2') },
        { value: '3',       label: t('s7a_o3') },
        { value: '4_plus',  label: t('s7a_o4') },
        { value: 'unknown', label: t('s7a_o5') }
      ];
      col.appendChild(renderOptions(opts7a, 'people_to_insure', function() { updateSidebar(sidebar); }));

      col.appendChild(el('div', 'as-mt-24'));
      col.appendChild(el('h2', 'as-step-question', t('s7b_q')));
      col.appendChild(el('p', 'as-microcopy', t('s7b_micro')));
      col.appendChild(el('div', 'as-mt-8'));
      var opts7b = [
        { value: 'under_18', label: t('s7b_o1') },
        { value: '18_35',    label: t('s7b_o2') },
        { value: '36_50',    label: t('s7b_o3') },
        { value: '51_59',    label: t('s7b_o4') },
        { value: '60_69',    label: t('s7b_o5') },
        { value: '70_plus',  label: t('s7b_o6') }
      ];
      col.appendChild(renderOptions(opts7b, 'main_age_range', function() { updateSidebar(sidebar); }));
      col.appendChild(makeNav(null, function() {
        return !!state.answers.people_to_insure && !!state.answers.main_age_range;
      }));
    }

    // ── Paso 8 — Póliza actual ──
    else if (stepNum === 8) {
      col.appendChild(makeHeader(t('s8_label'), t('s8_q')));
      var renewalSection = el('div', 'as-hidden');

      var opts8 = [
        { value: 'yes',     label: t('s8_o1') },
        { value: 'no',      label: t('s8_o2') },
        { value: 'unknown', label: t('s8_o3') }
      ];
      col.appendChild(renderOptions(opts8, 'has_current_policy', function(v) {
        trackEvent('current_policy_answered', { has_policy: v });
        if (v === 'yes') {
          renewalSection.classList.remove('as-hidden');
        } else {
          renewalSection.classList.add('as-hidden');
          state.answers.current_policy_renewal_window = 'not_applicable';
          state.answers.current_insurer = '';
        }
      }));

      // Renewal sub-section
      renewalSection.appendChild(el('h2', 'as-step-question as-mt-24', t('s8_q2')));
      var renewalOpts = [
        { value: 'under_30_days', label: t('s8_r1') },
        { value: '1_3_months',    label: t('s8_r2') },
        { value: '3_6_months',    label: t('s8_r3') },
        { value: 'over_6_months', label: t('s8_r4') },
        { value: 'unknown_date',  label: t('s8_r5') }
      ];
      renewalSection.appendChild(renderOptions(renewalOpts, 'current_policy_renewal_window'));

      // Insurer select
      var insLabel = el('div', 'as-mt-16');
      insLabel.appendChild(el('p', 'as-step-label', t('s8_ins')));
      var selWrap = el('div', 'as-select-wrap');
      var sel = document.createElement('select');
      sel.className = 'as-select';
      sel.id = 'as-current-insurer';
      var insurers = ['', 'Sanitas', 'Adeslas', 'DKV', 'AXA', 'Asisa', 'Mapfre'];
      insurers.forEach(function(ins) {
        var opt = document.createElement('option');
        opt.value = ins;
        opt.textContent = ins || t('s8_ins_ph');
        sel.appendChild(opt);
      });
      var otherOpt = document.createElement('option');
      otherOpt.value = 'other';
      otherOpt.textContent = state.lang === 'en' ? 'Other' : 'Otra';
      sel.appendChild(otherOpt);
      var noOpt = document.createElement('option');
      noOpt.value = 'none';
      noOpt.textContent = state.lang === 'en' ? 'Prefer not to say' : 'Prefiero no decirlo';
      sel.appendChild(noOpt);
      sel.addEventListener('change', function() { state.answers.current_insurer = sel.value; });
      selWrap.appendChild(sel);
      selWrap.appendChild(el('span', 'as-select-arrow', '▾'));
      insLabel.appendChild(selWrap);
      renewalSection.appendChild(insLabel);

      // Show renewal if already answered yes
      if (state.answers.has_current_policy === 'yes') renewalSection.classList.remove('as-hidden');
      col.appendChild(renewalSection);
      col.appendChild(makeNav(null, function() { return !!state.answers.has_current_policy; }));
    }

    // ── Paso 9 — Presupuesto + Plazo ──
    else if (stepNum === 9) {
      col.appendChild(makeHeader(t('s9_label'), t('s9_q1')));
      var opts9a = [
        { value: 'most_affordable',        label: t('s9_o1') },
        { value: 'balanced_option',        label: t('s9_o2') },
        { value: 'coverage_peace_priority',label: t('s9_o3') },
        { value: 'needs_guidance',         label: t('s9_o4') }
      ];
      col.appendChild(renderOptions(opts9a, 'budget_priority', function() { updateSidebar(sidebar); }));

      col.appendChild(el('div', 'as-mt-24'));
      col.appendChild(el('h2', 'as-step-question', t('s9_q2')));
      col.appendChild(el('div', 'as-mt-8'));
      var opts9b = [
        { value: 'asap',          label: t('s9_t1') },
        { value: 'this_month',    label: t('s9_t2') },
        { value: 'researching',   label: t('s9_t3') },
        { value: 'information_only', label: t('s9_t4') }
      ];
      col.appendChild(renderOptions(opts9b, 'purchase_timeline'));
      col.appendChild(makeNav(null, function() {
        return !!state.answers.budget_priority && !!state.answers.purchase_timeline;
      }));
    }

    layout.appendChild(col);
    if (sidebar) layout.appendChild(sidebar);
    main.appendChild(layout);
    return main;
  }

  // ── Render: Gate (formulario) ──────────────────────────────────────────────
  function renderGate() {
    var main = el('div', 'as-screen-gate');
    var wrap = el('div', 'as-wrap');

    // Cabecera
    var gateCard = el('div', 'as-gate-card');
    gateCard.innerHTML = '<div class="as-gate-icon">📋</div>' +
      '<h2>' + t('gate_title') + '</h2>' +
      '<p>' + t('gate_text') + '</p>';
    wrap.appendChild(gateCard);

    // Formulario
    var form = document.createElement('form');
    form.id = 'as-diag-form';
    form.method = 'post';
    form.action = window.location.href;
    form.target = 'altiva-diag-target';
    form.setAttribute('novalidate', '');

    function makeField(labelText, inputEl, required) {
      var group = el('div', 'as-form-group');
      var lbl = document.createElement('label');
      lbl.textContent = labelText;
      if (required) {
        var req = el('span', 'as-required', ' *');
        lbl.appendChild(req);
      }
      lbl.setAttribute('for', inputEl.id);
      group.appendChild(lbl);
      group.appendChild(inputEl);
      var errEl = el('span', 'as-field-error as-hidden');
      errEl.id = inputEl.id + '-error';
      group.appendChild(errEl);
      return group;
    }

    function makeInput(id, type, ph) {
      var inp = document.createElement('input');
      inp.type = type || 'text';
      inp.id = id;
      inp.name = id;
      inp.className = 'as-input';
      inp.placeholder = ph || '';
      return inp;
    }

    // Campos visibles
    form.appendChild(makeField(t('f_name'),  makeInput('firstname', 'text'), true));
    form.appendChild(makeField(t('f_phone'), makeInput('phone', 'tel'),      true));
    form.appendChild(makeField(t('f_email'), makeInput('email', 'email'),    true));
    form.appendChild(makeField(t('f_city'),  makeInput('city_or_province', 'text'), false));

    // Preferencia de contacto
    var contactGroup = el('div', 'as-form-group');
    contactGroup.appendChild(el('label', null, t('f_contact')));
    var contactOpts = el('div', 'as-contact-options');
    [['whatsapp', t('f_wa')], ['call', t('f_call')], ['email', t('f_mail')]].forEach(function(pair) {
      var cb = document.createElement('button');
      cb.type = 'button';
      cb.className = 'as-contact-option';
      cb.textContent = pair[1];
      cb.setAttribute('data-val', pair[0]);
      if (state.answers.preferred_contact_method === pair[0]) cb.classList.add('is-selected');
      cb.addEventListener('click', function() {
        contactOpts.querySelectorAll('.as-contact-option').forEach(function(x) { x.classList.remove('is-selected'); });
        cb.classList.add('is-selected');
        state.answers.preferred_contact_method = pair[0];
      });
      contactOpts.appendChild(cb);
    });
    contactGroup.appendChild(contactOpts);
    form.appendChild(contactGroup);

    // Consentimientos
    var privGroup = el('div', 'as-consent-group');
    var privLabel = document.createElement('label');
    privLabel.className = 'as-consent-label';
    var privCheck = document.createElement('input');
    privCheck.type = 'checkbox';
    privCheck.id   = 'privacy_consent';
    privCheck.name = 'privacy_consent';
    privCheck.required = true;
    var privText = el('span', null);
    privText.innerHTML = t('f_privacy').replace('{url}', PRIVACY_URL);
    privLabel.appendChild(privCheck);
    privLabel.appendChild(privText);
    privGroup.appendChild(privLabel);
    var privErr = el('span', 'as-field-error as-hidden');
    privErr.id = 'privacy_consent-error';
    privGroup.appendChild(privErr);
    form.appendChild(privGroup);

    // Campos ocultos
    var hiddenFields = [
      'preferred_language','insurance_profile','insurance_interest',
      'hospitalization_preference','service_payment_preference','dental_addon_interest',
      'people_to_insure','main_age_range','has_current_policy',
      'current_policy_renewal_window','current_insurer','budget_priority',
      'purchase_timeline','recommended_route','secondary_recommendations',
      'lead_score_altiva','diagnostic_summary','partner_id',
      'utm_source','utm_medium','utm_campaign','utm_content','landing_url',
      'commercial_contact_consent'
    ];
    hiddenFields.forEach(function(name) {
      var inp = document.createElement('input');
      inp.type = 'hidden';
      inp.name = name;
      inp.id   = 'hf_' + name;
      form.appendChild(inp);
    });

    // Submit button — tipo submit real (punto 4)
    var submitBtn = el('button', 'as-btn as-btn-primary as-mt-16', t('f_submit'));
    submitBtn.type = 'submit';
    submitBtn.style.width = '100%';
    form.appendChild(submitBtn);

    // Submit natural hacia iframe oculto: mejora compatibilidad con HubSpot non-HubSpot forms.
    // Si hay errores se cancela; si todo es válido, se dejan continuar el submit nativo y el respaldo AJAX.
    form.addEventListener('submit', function(e) {
      var ok = handleSubmit(form);
      if (!ok) {
        e.preventDefault();
      }
    });

    wrap.appendChild(form);
    main.appendChild(wrap);
    return main;
  }

  // ── Submit handler ─────────────────────────────────────────────────────────
  function handleSubmit(form) {
    var lang = state.lang;
    var errors = false;

    function showError(fieldId, msg) {
      var inp = form.querySelector('#' + fieldId);
      var err = form.querySelector('#' + fieldId + '-error');
      if (inp) inp.classList.add('has-error');
      if (err) { err.textContent = msg; err.classList.remove('as-hidden'); }
      errors = true;
    }

    function clearError(fieldId) {
      var inp = form.querySelector('#' + fieldId);
      var err = form.querySelector('#' + fieldId + '-error');
      if (inp) inp.classList.remove('has-error');
      if (err) { err.textContent = ''; err.classList.add('as-hidden'); }
    }

    ['firstname','phone','email','privacy_consent'].forEach(function(f) { clearError(f); });

    var firstname = form.querySelector('#firstname');
    var phone     = form.querySelector('#phone');
    var email     = form.querySelector('#email');
    var privacy   = form.querySelector('#privacy_consent');

    if (!firstname || !firstname.value.trim()) showError('firstname', t('f_err_req'));
    if (!phone || !phone.value.trim()) showError('phone', t('f_err_req'));
    else if (!/^[+0-9\s\-]{7,}$/.test(phone.value.trim())) showError('phone', t('f_err_phone'));
    if (!email || !email.value.trim()) showError('email', t('f_err_req'));
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) showError('email', t('f_err_email'));
    if (!privacy || !privacy.checked) showError('privacy_consent', t('f_err_priv'));

    if (errors) return false;

    // Calcular scores
    calculateScores();
    var route = getRecommendedRoute();
    var recs  = getSecondaryRecommendations();
    var summary = buildDiagnosticSummary(route, recs);

    // Guardar en state
    state.answers.firstname              = firstname.value.trim();
    state.answers.phone                  = phone.value.trim();
    state.answers.email                  = email.value.trim();
    state.answers.city_or_province       = (form.querySelector('#city_or_province') || {}).value || '';

    // Poblar campos ocultos
    var fieldMap = {
      preferred_language:           state.answers.preferred_language || '',
      insurance_profile:            state.answers.insurance_profile || '',
      insurance_interest:           state.answers.insurance_interest || '',
      hospitalization_preference:   state.answers.hospitalization_preference || '',
      service_payment_preference:   state.answers.service_payment_preference || '',
      dental_addon_interest:        state.answers.dental_addon_interest || '',
      people_to_insure:             state.answers.people_to_insure || '',
      main_age_range:               state.answers.main_age_range || '',
      has_current_policy:           state.answers.has_current_policy || '',
      current_policy_renewal_window: state.answers.current_policy_renewal_window || '',
      current_insurer:              state.answers.current_insurer || '',
      budget_priority:              state.answers.budget_priority || '',
      purchase_timeline:            state.answers.purchase_timeline || '',
      recommended_route:            route,
      secondary_recommendations:    recs.join(','),
      lead_score_altiva:            String(state.scores.lead_score_altiva),
      diagnostic_summary:           summary,
      partner_id:                   state.partner,
      utm_source:                   state.utm.utm_source || '',
      utm_medium:                   state.utm.utm_medium || '',
      utm_campaign:                 state.utm.utm_campaign || '',
      utm_content:                  state.utm.utm_content || '',
      landing_url:                  window.location.href,
      commercial_contact_consent:   privacy && privacy.checked ? 'yes' : 'no'
    };

    for (var name in fieldMap) {
      var inp = form.querySelector('#hf_' + name);
      if (inp) inp.value = fieldMap[name];
    }

    // Disparar evento GTM
    trackEvent('lead_form_submitted', {
      recommended_route: route,
      lead_score:        state.scores.lead_score_altiva
    });

    // Disparar evento nativo para futura integración HubSpot
    var customEvent = new CustomEvent('diagnostic_form_submitted', {
      detail: { route: route, score: state.scores.lead_score_altiva, answers: state.answers }
    });
    document.dispatchEvent(customEvent);

    // Respaldo AJAX a WordPress (almacena en BD + email notificación).
    // El submit nativo continuará hacia el iframe oculto para favorecer captura de HubSpot.
    if (typeof altivaDiagConfig !== 'undefined' && altivaDiagConfig.ajaxurl) {
      var ajaxData = new FormData(form);
      ajaxData.append('action', 'altiva_diag_submit');
      ajaxData.append('nonce', altivaDiagConfig.nonce);
      fetch(altivaDiagConfig.ajaxurl, { method: 'POST', body: ajaxData }).catch(function() {});
    }

    // Mostrar resultado sin esperar respuesta del iframe/servidor.
    setTimeout(function() {
      renderResult(route, recs);
    }, 250);

    return true;
  }

  // ── Render: Resultado ──────────────────────────────────────────────────────
  function renderResult(route, recs) {
    var routeMap  = tr('routes');
    var whyMap    = tr('why');
    var reviewMap = tr('review');
    var nextMap   = tr('next_step');
    var ctaMap    = tr('cta_label');

    var routeLabel = routeMap[route]   || routeMap['comparison'];
    var whyText    = whyMap[route]     || whyMap['comparison'];
    var reviewText = reviewMap[route]  || reviewMap['comparison'];
    var nextText   = nextMap[route]    || nextMap['default'];
    var ctaText    = ctaMap[route]     || ctaMap['comparison'];

    var main = el('div', 'as-screen-result');
    var wrap = el('div', 'as-wrap');

    // Header
    var header = el('div', 'as-result-header');
    header.innerHTML =
      '<div class="as-result-badge">' + t('res_badge') + '</div>' +
      '<h2>' + t('res_badge') + '</h2>' +
      '<p class="as-result-route-label">' + routeLabel + '</p>' +
      '<span class="as-score-pill">' + t('res_score').replace('{score}', state.scores.lead_score_altiva) + '</span>';
    wrap.appendChild(header);

    // Card — Por qué
    var cardWhy = el('div', 'as-result-card');
    cardWhy.innerHTML = '<h3>' + t('res_why') + '</h3><p>' + whyText + '</p>';
    wrap.appendChild(cardWhy);

    // Card — Conviene revisar
    var cardReview = el('div', 'as-result-card');
    cardReview.innerHTML = '<h3>' + t('res_review') + '</h3><p class="as-review-list">' + reviewText + '</p>';
    wrap.appendChild(cardReview);

    // Card — Siguiente paso
    var cardNext = el('div', 'as-result-card');
    cardNext.innerHTML = '<h3>' + t('res_next') + '</h3><p>' + nextText + '</p>';
    wrap.appendChild(cardNext);

    // Recomendaciones adicionales
    recs.forEach(function(rec) {
      var addMap = {
        digital:  t('add_digital'),
        dental:   t('add_dental'),
        autonomo: t('add_autonomo'),
        policy:   t('add_policy')
      };
      if (addMap[rec]) {
        var addEl = el('div', 'as-additional-rec');
        var parts = addMap[rec].split(': ');
        addEl.innerHTML = '<strong>' + parts[0] + '</strong><p>' + parts.slice(1).join(': ') + '</p>';
        wrap.appendChild(addEl);
      }
    });

    // CTA block
    var ctaBlock = el('div', 'as-result-cta-block');
    ctaBlock.innerHTML = '<p class="as-cta-label">' + ctaText + '</p>';

    // WhatsApp button
    var waMsg = state.lang === 'en'
      ? 'Hello Altiva Salud, I completed the Private Health Insurance Diagnosis and would like personalized guidance.\n\nRecommended route: ' + routeLabel + '\nLead score: ' + state.scores.lead_score_altiva
      : 'Hola Altiva Salud, he completado el Diagnóstico de Seguro Médico Privado y quiero orientación personalizada.\n\nRuta recomendada: ' + routeLabel + '\nLead score: ' + state.scores.lead_score_altiva;

    var waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(waMsg);
    var waBtn = document.createElement('a');
    waBtn.href      = waUrl;
    waBtn.target    = '_blank';
    waBtn.rel       = 'noopener noreferrer';
    waBtn.className = 'as-btn as-btn-whatsapp';
    waBtn.innerHTML = '💬 ' + t('res_wa');
    waBtn.addEventListener('click', function() {
      trackEvent('whatsapp_clicked', { route: route });
    });
    ctaBlock.appendChild(waBtn);

    // Reiniciar
    var restartBtn = btn(t('res_restart'), 'as-btn-secondary as-mt-16', function() {
      state.answers = {};
      state.scores  = getEmptyScores();
      state.lang    = 'es';
      renderApp();
    });
    restartBtn.style.width = '100%';
    ctaBlock.appendChild(restartBtn);

    wrap.appendChild(ctaBlock);

    // Disclaimer
    wrap.appendChild(el('p', 'as-microcopy as-mt-24 as-text-center', t('res_disc')));

    main.appendChild(wrap);

    // Inyectar en ROOT
    ROOT.innerHTML = '';
    ROOT.appendChild(main);

    trackEvent('diagnostic_result_viewed', { route: route });
  }

  // ── Navigation ─────────────────────────────────────────────────────────────
  function goToStep(stepNum) {
    state.currentStep   = stepNum;
    state.currentScreen = stepNum > TOTAL_STEPS ? 'gate' : 'step';
    renderApp();
    ROOT.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function trackStepEvent(stepNum) {
    var events = {
      1: 'language_selected',
      2: 'profile_selected',
      3: 'need_selected',
      4: 'hospitalization_answered',
      5: 'copay_answered',
      6: 'dental_answered',
      7: 'age_answered',
      8: 'current_policy_answered',
      9: 'budget_answered'
    };
    if (events[stepNum]) trackEvent(events[stepNum]);
  }

  // ── Render app ─────────────────────────────────────────────────────────────
  function renderApp() {
    ROOT.innerHTML = '';

    if (state.currentScreen === 'hero' || state.currentStep === 0) {
      ROOT.appendChild(renderHero());
      return;
    }

    if (state.currentScreen === 'gate' || state.currentStep > TOTAL_STEPS) {
      var prog = renderProgressBar(TOTAL_STEPS, TOTAL_STEPS);
      ROOT.appendChild(prog);
      var gateWrap = el('div', 'as-wrap');
      ROOT.appendChild(gateWrap);
      trackEvent('lead_form_viewed');
      ROOT.innerHTML = '';
      var gateProgress = renderProgressBar(TOTAL_STEPS, TOTAL_STEPS);
      ROOT.appendChild(gateProgress);
      ROOT.appendChild(renderGate());
      return;
    }

    // Steps 1-10
    var progressFrag = renderProgressBar(state.currentStep, TOTAL_STEPS);
    ROOT.appendChild(progressFrag);

    var sidebar = null;
    if (state.currentStep > 1) {
      sidebar = el('div', 'as-sidebar-card');
      updateSidebar(sidebar);
    }

    var stepWrap = el('div', 'as-wrap');
    stepWrap.appendChild(buildStep(state.currentStep, sidebar));
    ROOT.appendChild(stepWrap);
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  captureUtms();
  renderApp();

})();
