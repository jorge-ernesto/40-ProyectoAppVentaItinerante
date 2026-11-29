/**
 * @NApiVersion 2.1
 * @NModuleScope SameAccount
 */
define(['./SJ.Library.Helper', 'N'],

    function (objHelper, N) {

        const { log, search, query } = N;

        /** La nota que llevan las estimaciones creadas desde la app. Asi se reconocen. */
        const ESTIMATE_MEMO = 'Creado desde App Venta Itinerante';

        /** Cuantas cotizaciones devuelve el listado como maximo. */
        const MAXIMO_COTIZACIONES = 200;

        /******************/

        /**
         * Obtiene las campañas activas y vigentes hoy donde esta el usuario
         *
         * Cada campaña es un registro SJ Campaña Venta Itinerante (customrecord_sj_camp_venta_itin). El usuario
         * tiene que estar en su campo Usuarios.
         *
         * LA VIGENCIA
         * Una fecha vacia no limita: sin "desde" la campaña vale desde siempre, y sin "hasta" no
         * vence. Asi la campaña se puede usar antes de que San Jorge defina sus fechas.
         *
         * EL TOKEN
         * Cada campaña sale con el token de apiperu.dev. Es solo para el Suitelet: nunca se
         * devuelve a la pagina.
         *
         * @param {string} usuarioId - Id interno del empleado que entro
         * @param {string} [campanaId] - Para traer una sola campaña
         * @returns {Array} campañas, ordenadas por nombre
         */
        function getDataCampanas(usuarioId, campanaId) {

            // Debug
            log.debug('', 'getDataCampanas start');

            // Declarar variables
            let resultCampanas = [];

            // Filtros
            let filters = [
                ['isinactive', 'is', 'F'],
                'AND',
                ['custrecord_sj_cvi_usuarios', 'anyof', usuarioId],
                'AND',
                [['custrecord_sj_cvi_desde', 'isempty', ''], 'OR', ['custrecord_sj_cvi_desde', 'onorbefore', 'today']],
                'AND',
                [['custrecord_sj_cvi_hasta', 'isempty', ''], 'OR', ['custrecord_sj_cvi_hasta', 'onorafter', 'today']]
            ];

            if (campanaId) {
                filters.push('AND');
                filters.push(['internalid', 'anyof', campanaId]);
            }

            // Declarar search
            let searchObject = {
                type: 'customrecord_sj_camp_venta_itin',
                columns: [
                    search.createColumn({ name: 'name', sort: search.Sort.ASC, label: 'Nombre' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_almacen', label: 'Almacen de salida' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_departamento', label: 'Departamento' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_dias_vigencia', label: 'Vigencia de la cotizacion' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_lista_precios', label: 'Lista de precios' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_vendedor_respaldo', label: 'Vendedor de respaldo' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_categoria', label: 'Categoria del cliente nuevo' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_subcategoria', label: 'Subcategoria del cliente nuevo' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_cuenta_cobrar', label: 'Cuenta por cobrar' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_articulos', label: 'Articulos' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_correo_oblig', label: 'Correo obligatorio' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_bloquear_ruc', label: 'Bloquear RUC' }),
                    search.createColumn({ name: 'custrecord_sj_cvi_token_apiperu', label: 'Token de apiperu.dev' })
                ],
                filters: filters
            };

            // Un check llega como true o como 'T', segun de donde venga
            let marcado = (valor) => valor === true || valor === 'T';

            // Crear search
            let searchContext = search.create(searchObject);

            // Recorrer search - las campañas de un usuario son pocas
            searchContext.run().each((row) => {
                resultCampanas.push({
                    id: String(row.id),
                    nombre: row.getValue('name'),
                    almacen_id: row.getValue('custrecord_sj_cvi_almacen'),
                    almacen: row.getText('custrecord_sj_cvi_almacen'),
                    departamento_id: row.getValue('custrecord_sj_cvi_departamento'),
                    dias_vigencia: Number(row.getValue('custrecord_sj_cvi_dias_vigencia')) || 0,
                    lista_precios_id: row.getValue('custrecord_sj_cvi_lista_precios'),
                    lista_precios: row.getText('custrecord_sj_cvi_lista_precios'),
                    vendedor_respaldo_id: row.getValue('custrecord_sj_cvi_vendedor_respaldo'),
                    vendedor_respaldo: row.getText('custrecord_sj_cvi_vendedor_respaldo'),
                    categoria_id: row.getValue('custrecord_sj_cvi_categoria'),
                    subcategoria_id: row.getValue('custrecord_sj_cvi_subcategoria'),
                    cuenta_cobrar_id: row.getValue('custrecord_sj_cvi_cuenta_cobrar'),

                    // Una seleccion multiple llega como "7624,7622,15076"
                    articulo_ids: String(row.getValue('custrecord_sj_cvi_articulos') || '').split(',').filter(Boolean),

                    correo_obligatorio: marcado(row.getValue('custrecord_sj_cvi_correo_oblig')),
                    bloquear_ruc: marcado(row.getValue('custrecord_sj_cvi_bloquear_ruc')),
                    token_apiperu: row.getValue('custrecord_sj_cvi_token_apiperu')
                });

                return true;
            });

            return resultCampanas;
        }

        /******************/

        /**
         * Obtiene los articulos de una campaña con su precio, su unidad de venta y su imagen
         *
         * EL PRECIO
         * Es la tarifa de la lista de precios de la campaña, sin IGV, en soles (currencypage 1). Son
         * las mismas tablas que usa consultarListaPrecios en la API de la App de Pedidos. Un
         * articulo sin precio en esa lista no sale: no se podria vender.
         *
         * LA IMAGEN
         * Es el archivo del campo Item Display Image del articulo (pestana Web Store). Si no
         * tiene, la imagen sale vacia y la pagina muestra "Sin imagen".
         *
         * EL ORDEN
         * De mayor a menor precio, para que los panetones salgan antes que las galletas. El
         * registro de la campaña no tiene un campo de orden.
         *
         * @param {Array} articuloIds - Ids internos de los articulos de la campaña
         * @param {string} listaPreciosId - Id interno del nivel de precio de la campaña
         * @returns {Array} [{ id, codigo, nombre, unidad, tarifa, imagen }]
         */
        function getDataArticulos(articuloIds, listaPreciosId) {

            // Debug
            log.debug('', 'getDataArticulos start');

            // Solo numeros: los ids van escritos en la consulta
            let ids = (articuloIds || []).map(Number).filter((id) => Number.isInteger(id) && id > 0);

            if (!ids.length) return [];

            // Declarar query
            let sql = `
                SELECT
                    i.id AS id,
                    i.itemid AS codigo,
                    i.displayname AS nombre,
                    i.description AS descripcion,
                    BUILTIN.DF(i.saleunit) AS unidad,
                    ip.price AS tarifa,
                    f.url AS imagen
                FROM item i
                JOIN itemprice ip ON ip.item = i.id
                LEFT JOIN file f ON f.id = i.storedisplayimage
                WHERE i.id IN (${ids.join(',')})
                    AND i.isinactive = 'F'
                    AND ip.pricelevel = ?
                    AND ip.currencypage = 1
                    AND ip.isinactive = 'F'
                ORDER BY ip.price DESC, i.itemid ASC
            `;

            // Ejecutar query
            let rows = query.runSuiteQL({ query: sql, params: [Number(listaPreciosId)] }).asMappedResults();

            // Un articulo con precios por cantidad tendria una fila por tramo: se deja la primera
            let vistos = {};
            let resultArticulos = [];

            rows.forEach((row) => {
                if (vistos[row.id]) return;
                vistos[row.id] = true;

                resultArticulos.push({
                    id: String(row.id),
                    codigo: row.codigo,
                    nombre: row.nombre || row.descripcion || row.codigo,
                    unidad: row.unidad || '',
                    tarifa: Number(row.tarifa),
                    imagen: row.imagen || ''
                });
            });

            // Si falta alguno, queda en el registro de ejecucion para avisar a San Jorge
            if (resultArticulos.length < ids.length) {
                let faltan = ids.filter((id) => !vistos[id]);
                log.audit('getDataArticulos', `Articulos sin precio en la lista ${listaPreciosId} o inactivos: ${faltan.join(', ')}`);
            }

            return resultArticulos;
        }

        /******************/

        /**
         * Obtiene las estimaciones creadas desde la app en una campaña
         *
         * Filtra por la nota (ESTIMATE_MEMO, las creo la app) y por el campo "SJ Campaña Venta
         * Itinerante" (custbody_sj_camp_venta_itin, de esta campaña) (ADR 0005, 29/11/2026). Si
         * alguien cambia la nota o la campaña de una estimacion a mano, deja de salir aca.
         *
         * @param {string} campanaId - Id interno de la campaña
         * @param {boolean} soloHoy - true para las de hoy, false para todas
         * @returns {Array} [{ id, numero, fecha, cliente, documento, total, estado, estado_id }], las ultimas primero
         */
        function getDataCotizaciones(campanaId, soloHoy) {

            // Debug
            log.debug('', 'getDataCotizaciones start');

            // Declarar variables
            let resultCotizaciones = [];

            // Filtros
            let filters = [
                ['type', 'anyof', 'Estimate'],
                'AND',
                ['mainline', 'is', 'T'],
                'AND',
                ['memo', 'is', ESTIMATE_MEMO],
                'AND',
                ['custbody_sj_camp_venta_itin', 'anyof', campanaId]
            ];

            if (soloHoy) {
                filters.push('AND');
                filters.push(['trandate', 'on', 'today']);
            }

            // Declarar search
            let searchObject = {
                type: search.Type.ESTIMATE,
                columns: [
                    search.createColumn({ name: 'internalid', sort: search.Sort.DESC, label: 'ID interno' }),
                    search.createColumn({ name: 'tranid', label: 'Numero' }),
                    search.createColumn({ name: 'trandate', label: 'Fecha' }),
                    search.createColumn({ name: 'altname', join: 'customer', label: 'Cliente' }),
                    search.createColumn({ name: 'custentity_pe_document_number', join: 'customer', label: 'Documento' }),
                    search.createColumn({ name: 'total', label: 'Total' }),
                    search.createColumn({ name: 'statusref', label: 'Estado' })
                ],
                filters: filters
            };

            // Crear search
            let searchContext = search.create(searchObject);

            // Recorrer search
            searchContext.run().getRange({ start: 0, end: MAXIMO_COTIZACIONES }).forEach((row) => {
                let { columns } = row;

                resultCotizaciones.push({
                    id: String(row.id),
                    numero: row.getValue(columns[1]),
                    fecha: row.getValue(columns[2]),
                    cliente: row.getValue(columns[3]),
                    documento: row.getValue(columns[4]),
                    total: Number(row.getValue(columns[5])) || 0,
                    estado: row.getText(columns[6]),
                    estado_id: row.getValue(columns[6])
                });
            });

            return resultCotizaciones;
        }

        /**
         * Busca un cliente activo por su numero de documento (RUC o DNI)
         *
         * El documento esta en "PE Numero de documento" (custentity_pe_document_number), que es
         * como lo guarda la localizacion. Si hubiera mas de uno, se usa el mas reciente.
         *
         * EL CELULAR Y EL CORREO
         * En NetSuite el telefono esta como "+51 999111222" (470 de 472 clientes recientes). La
         * pagina trabaja con los 9 digitos, asi que se le quita el +51. Se devuelven tal cual
         * estan, aunque sean genericos: la pagina avisa y pide completarlos.
         *
         * EL CLIENTE INACTIVO
         * Con inactivo = true busca entre los inactivos. La app no crea otro cliente con el mismo
         * documento: el nuevo quedaria duplicado y con el codigo temporal, porque el codigo
         * "C-" + documento ya lo tiene el inactivo (prueba del 28/11/2026). En su lugar, lo
         * reactiva, avisando a la vendedora.
         *
         * @param {string} documento - 8 u 11 digitos
         * @param {boolean} [inactivo] - true para buscar entre los inactivos
         * @returns {Object|null} { id, codigo, nombre, documento, tipo_persona, direccion, distrito, celular, telefono, correo, inactivo }
         */
        function getDataClientePorDocumento(documento, inactivo = false) {

            // Debug
            log.debug('', 'getDataClientePorDocumento start');

            let resultCliente = null;

            let searchObj = search.create({
                type: 'customer',
                filters: [
                    ['custentity_pe_document_number', 'is', documento],
                    'AND',
                    ['isinactive', 'is', inactivo ? 'T' : 'F']
                ],
                columns: [
                    search.createColumn({ name: 'internalid', sort: search.Sort.DESC }),
                    search.createColumn({ name: 'entityid' }),
                    search.createColumn({ name: 'altname' }),
                    search.createColumn({ name: 'custentity_pe_type_of_person' }),
                    // La direccion de facturacion predeterminada, campo por campo (no el texto armado
                    // "Direccion", que trae el destinatario y otras lineas)
                    search.createColumn({ name: 'address1', join: 'billingAddress' }),
                    search.createColumn({ name: 'custrecord_pe_ubigeo', join: 'billingAddress' }),
                    search.createColumn({ name: 'custrecord_pe_cod_ubigeo', join: 'billingAddress' }),
                    search.createColumn({ name: 'phone' }),
                    search.createColumn({ name: 'email' })
                ]
            });

            // Entre inactivos puede haber mas de uno (un duplicado con el codigo temporal): se
            // prefiere el que tiene el codigo normal, "C-" + documento
            let filas = searchObj.run().getRange({ start: 0, end: 10 });
            let fila = filas.find(row => row.getValue('entityid') === `C-${documento}`) || filas[0];

            [fila].filter(Boolean).forEach(row => {
                let ubigeo = row.getText({ name: 'custrecord_pe_ubigeo', join: 'billingAddress' });
                let codigoUbigeo = row.getValue({ name: 'custrecord_pe_cod_ubigeo', join: 'billingAddress' });

                let telefono = row.getValue('phone') || '';
                let digitos = String(telefono).replace(/\D/g, '');
                if (digitos.length > 9 && digitos.startsWith('51')) digitos = digitos.slice(2);

                resultCliente = {
                    id: String(row.id),
                    codigo: row.getValue('entityid'),
                    nombre: row.getValue('altname'),
                    documento: documento,
                    tipo_persona: row.getText('custentity_pe_type_of_person'),
                    // Solo para mostrar: al cliente existente no se le cambia la direccion
                    direccion: row.getValue({ name: 'address1', join: 'billingAddress' }) || '',
                    distrito: ubigeo ? `${ubigeo}${codigoUbigeo ? ` (${codigoUbigeo})` : ''}` : '',
                    // El celular sin el +51, y el telefono como esta en NetSuite. Si no es un celular
                    // valido (o es el generico +51999999999), la pagina lo dice y pide completarlo
                    celular: digitos,
                    telefono: telefono,
                    correo: row.getValue('email') || '',
                    inactivo: inactivo
                };
            });

            // Debug
            log.debug('getDataClientePorDocumento', resultCliente ? resultCliente.codigo : 'no existe');

            return resultCliente;
        }

        /**
         * Obtiene la lista PE Ubigeo (customrecord_pe_ubigeo): los distritos del Peru
         *
         * La pagina la pide una sola vez, cuando la vendedora tiene que elegir el distrito. El
         * nombre es "Departamento: Provincia: Distrito".
         *
         * @returns {Array} [{ id, codigo, nombre }], ordenados por nombre
         */
        function getDataUbigeos() {

            // Debug
            log.debug('', 'getDataUbigeos start');

            let sql = `
                SELECT
                    u.id,
                    u.custrecord_pe_codigo AS codigo,
                    u.name AS nombre
                FROM
                    customrecord_pe_ubigeo u
                WHERE
                    u.isinactive = 'F'
                ORDER BY
                    u.name
            `;

            let rows = query.runSuiteQL({ query: sql }).asMappedResults();

            // Solo distritos: codigo de 6 digitos. La lista PE Ubigeo tiene algunas
            // filas que no son distritos (direcciones, un pais) y no deben elegirse.
            let resultUbigeos = rows
                .filter(row => /^\d{6}$/.test(String(row.codigo || '')))
                .map(row => ({
                    id: String(row.id),
                    codigo: row.codigo,
                    nombre: row.nombre
                }));

            // Debug
            log.debug('getDataUbigeos', resultUbigeos.length);

            return resultUbigeos;
        }

        /**
         * Busca un distrito de PE Ubigeo por su codigo de 6 digitos (el que da SUNAT)
         *
         * @param {string} codigo - Ejemplo: 150130
         * @returns {Object|null} { id, codigo, nombre }
         */
        function getDataUbigeoPorCodigo(codigo) {

            if (!/^\d{6}$/.test(String(codigo || ''))) return null;

            let sql = `
                SELECT
                    u.id,
                    u.custrecord_pe_codigo AS codigo,
                    u.name AS nombre
                FROM
                    customrecord_pe_ubigeo u
                WHERE
                    u.isinactive = 'F'
                    AND u.custrecord_pe_codigo = ?
            `;

            let rows = query.runSuiteQL({ query: sql, params: [String(codigo)] }).asMappedResults();

            return rows.length ? { id: String(rows[0].id), codigo: rows[0].codigo, nombre: rows[0].nombre } : null;
        }

        /**
         * Busca un distrito de PE Ubigeo por su id interno (el que eligio la vendedora)
         *
         * @param {string} id
         * @returns {Object|null} { id, codigo, nombre }
         */
        function getDataUbigeoPorId(id) {

            if (!/^\d+$/.test(String(id || ''))) return null;

            let sql = `
                SELECT
                    u.id,
                    u.custrecord_pe_codigo AS codigo,
                    u.name AS nombre
                FROM
                    customrecord_pe_ubigeo u
                WHERE
                    u.isinactive = 'F'
                    AND u.id = ?
            `;

            let rows = query.runSuiteQL({ query: sql, params: [Number(id)] }).asMappedResults();

            // Igual que la lista: solo un distrito con codigo de 6 digitos
            if (!rows.length || !/^\d{6}$/.test(String(rows[0].codigo || ''))) return null;

            return { id: String(rows[0].id), codigo: rows[0].codigo, nombre: rows[0].nombre };
        }

        return {
            ESTIMATE_MEMO,
            getDataCampanas,
            getDataArticulos,
            getDataCotizaciones,
            getDataClientePorDocumento,
            getDataUbigeos,
            getDataUbigeoPorCodigo,
            getDataUbigeoPorId
        }

    });
