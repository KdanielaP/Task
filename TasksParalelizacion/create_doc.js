const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageNumber, Footer, PageBreak
} = require('docx');
const fs = require('fs');

const BLUE = "1F5C99";
const LIGHT_BLUE = "D6E4F0";
const DARK = "1A1A2E";
const GREEN = "1A6B3A";
const LIGHT_GREEN = "D4EDDA";
const GRAY_BG = "F4F4F4";
const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };
const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function heading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 120 },
    children: [new TextRun({ text, bold: true, size: 32, color: BLUE, font: "Arial" })]
  });
}

function heading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 80 },
    children: [new TextRun({ text, bold: true, size: 26, color: DARK, font: "Arial" })]
  });
}

function para(text, opts = {}) {
  return new Paragraph({
    spacing: { before: 80, after: 80 },
    children: [new TextRun({ text, size: 22, font: "Arial", ...opts })]
  });
}

function bulletItem(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, size: 22, font: "Arial" })]
  });
}

function codeBlock(lines) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders,
            width: { size: 9360, type: WidthType.DXA },
            shading: { fill: "1E1E1E", type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 200, right: 200 },
            children: lines.map(line =>
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [new TextRun({
                  text: line,
                  size: 18,
                  font: "Courier New",
                  color: "D4D4D4"
                })]
              })
            )
          })
        ]
      })
    ]
  });
}

function space() {
  return new Paragraph({ spacing: { before: 60, after: 60 }, children: [new TextRun("")] });
}

function infoBox(title, text, fill = LIGHT_BLUE, titleColor = BLUE) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders,
            width: { size: 9360, type: WidthType.DXA },
            shading: { fill, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 160, right: 160 },
            children: [
              new Paragraph({ spacing: { before: 0, after: 40 }, children: [new TextRun({ text: title, bold: true, size: 22, color: titleColor, font: "Arial" })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text, size: 22, font: "Arial" })] })
            ]
          })
        ]
      })
    ]
  });
}

function summaryTable(rows) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2500, 6860],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders, width: { size: 2500, type: WidthType.DXA },
            shading: { fill: BLUE, type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text: "Concepto", bold: true, size: 22, color: "FFFFFF", font: "Arial" })] })]
          }),
          new TableCell({
            borders, width: { size: 6860, type: WidthType.DXA },
            shading: { fill: BLUE, type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text: "Descripcion", bold: true, size: 22, color: "FFFFFF", font: "Arial" })] })]
          }),
        ]
      }),
      ...rows.map(([c, d], i) => new TableRow({
        children: [
          new TableCell({
            borders, width: { size: 2500, type: WidthType.DXA },
            shading: { fill: i % 2 === 0 ? LIGHT_BLUE : "FFFFFF", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text: c, bold: true, size: 20, font: "Courier New" })] })]
          }),
          new TableCell({
            borders, width: { size: 6860, type: WidthType.DXA },
            shading: { fill: i % 2 === 0 ? LIGHT_BLUE : "FFFFFF", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text: d, size: 20, font: "Arial" })] })]
          }),
        ]
      }))
    ]
  });
}

const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
      }
    ]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial", color: BLUE },
        paragraph: { spacing: { before: 360, after: 120 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial", color: DARK },
        paragraph: { spacing: { before: 240, after: 80 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Tasks en C# y Paralelizacion  |  Pagina ", size: 18, font: "Arial", color: "888888" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, font: "Arial", color: "888888" })
          ]
        })]
      })
    },
    children: [
      // ====== PORTADA ======
      new Paragraph({ spacing: { before: 1200, after: 0 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "TASKS EN C# Y", bold: true, size: 52, font: "Arial", color: BLUE })] }),
      new Paragraph({ spacing: { before: 0, after: 240 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "PARALELIZACION", bold: true, size: 52, font: "Arial", color: BLUE })] }),
      new Paragraph({ spacing: { before: 0, after: 600 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Tarea - 1er Semestre Trimestre", size: 24, font: "Arial", color: "666666", italics: true })] }),
      infoBox(
        "Objetivo del documento",
        "Este documento cubre los 6 puntos de la tarea: Tasks y Threads en C#, uso de Tasks, " +
        "palabras reservadas async/await, paralelizacion de tareas, colecciones concurrentes " +
        "y prueba de concepto funcional.",
        LIGHT_BLUE, BLUE
      ),
      space(),
      new Paragraph({ children: [new PageBreak()] }),

      // ====== PUNTO 1 ======
      heading1("1. Que son las Tasks y Threads en C#"),
      space(),
      heading2("1.1 Thread (Hilo)"),
      para("Un Thread es la unidad basica de ejecucion del sistema operativo. Representa un hilo de bajo nivel que el SO gestiona directamente."),
      space(),
      bulletItem("Control manual del ciclo de vida (Start, Join, Abort)"),
      bulletItem("Alto costo de creacion y destruccion"),
      bulletItem("Sin valor de retorno nativo"),
      bulletItem("No compatible con async/await directamente"),
      space(),
      codeBlock([
        "// Crear y ejecutar un Thread",
        "Thread hilo = new Thread(() =>",
        "{",
        "    Console.WriteLine(\"Ejecutando en hilo: \" + Thread.CurrentThread.ManagedThreadId);",
        "    Thread.Sleep(500);",
        "});",
        "hilo.Start();",
        "hilo.Join(); // Esperar a que termine",
      ]),
      space(),
      heading2("1.2 Task (Tarea)"),
      para("Una Task es una abstraccion de alto nivel que usa internamente el ThreadPool del runtime de .NET. Es mas eficiente y flexible que un Thread directo."),
      space(),
      bulletItem("Administrada automaticamente por el ThreadPool"),
      bulletItem("Soporta valores de retorno con Task<T>"),
      bulletItem("Compatible con async/await de forma nativa"),
      bulletItem("Permite composicion: WhenAll, WhenAny, ContinueWith"),
      space(),
      codeBlock([
        "// Crear y ejecutar una Task",
        "Task tarea = Task.Run(() =>",
        "{",
        "    Console.WriteLine(\"Task en hilo: \" + Thread.CurrentThread.ManagedThreadId);",
        "});",
        "",
        "// Task con valor de retorno",
        "Task<int> tareaConRetorno = Task.Run(() => 42);",
        "int resultado = await tareaConRetorno; // resultado = 42",
      ]),
      space(),
      infoBox(
        "Diferencia clave",
        "Thread es para control fino y bajo nivel. Task es la forma moderna y recomendada en C# " +
        "para cualquier operacion asincrona o paralela, ya que es mas eficiente y expresiva.",
        LIGHT_BLUE, BLUE
      ),
      space(),
      new Paragraph({ children: [new PageBreak()] }),

      // ====== PUNTO 2 ======
      heading1("2. Como se usan los Tasks"),
      space(),
      para("Las Tasks ofrecen multiples formas de uso segun la necesidad del programa:"),
      space(),
      heading2("2.1 Task.Run — Ejecutar codigo en segundo plano"),
      codeBlock([
        "Task t = Task.Run(() => Console.WriteLine(\"Tarea en background\"));",
        "await t;",
      ]),
      space(),
      heading2("2.2 Task<T> — Con valor de retorno"),
      codeBlock([
        "Task<int> suma = Task.Run(() => 10 + 20);",
        "int resultado = await suma; // 30",
      ]),
      space(),
      heading2("2.3 Task.WhenAll — Esperar multiples tasks"),
      codeBlock([
        "Task t1 = Task.Run(() => ProcesarA());",
        "Task t2 = Task.Run(() => ProcesarB());",
        "Task t3 = Task.Run(() => ProcesarC());",
        "",
        "await Task.WhenAll(t1, t2, t3); // espera que TODAS terminen",
      ]),
      space(),
      heading2("2.4 Task.WhenAny — Esperar la primera"),
      codeBlock([
        "Task<int> rapida = Task.Run(async () => { await Task.Delay(100); return 1; });",
        "Task<int> lenta  = Task.Run(async () => { await Task.Delay(500); return 2; });",
        "",
        "Task<int> primera = (Task<int>)await Task.WhenAny(rapida, lenta);",
        "Console.WriteLine(\"Primera: \" + primera.Result); // 1",
      ]),
      space(),
      heading2("2.5 Task.Delay — Espera sin bloquear el hilo"),
      codeBlock([
        "await Task.Delay(1000); // pausa 1 segundo sin bloquear el hilo",
      ]),
      space(),
      new Paragraph({ children: [new PageBreak()] }),

      // ====== PUNTO 3 ======
      heading1("3. Para que sirven async y await"),
      space(),
      para("Las palabras reservadas async y await permiten escribir codigo asincrono de forma clara y legible, evitando el bloqueo del hilo de ejecucion mientras se espera una operacion lenta."),
      space(),
      heading2("3.1 async"),
      bulletItem("Marca un metodo como asincrono"),
      bulletItem("El metodo puede contener expresiones await"),
      bulletItem("Retorna Task, Task<T> o void (en eventos)"),
      space(),
      heading2("3.2 await"),
      bulletItem("Pausa la ejecucion del metodo actual sin bloquear el hilo"),
      bulletItem("El hilo queda libre para otras tareas mientras espera"),
      bulletItem("Retoma la ejecucion cuando la Task termina"),
      space(),
      codeBlock([
        "// Sin async/await (bloquea el hilo)",
        "string datos = ObtenerDatos().Result; // MALO: bloquea",
        "",
        "// Con async/await (no bloquea)",
        "public async Task<string> ObtenerDatosAsync()",
        "{",
        "    await Task.Delay(1000); // espera sin bloquear",
        "    return \"Datos listos\";",
        "}",
        "",
        "// Uso correcto",
        "string datos = await ObtenerDatosAsync();",
      ]),
      space(),
      heading2("3.3 Ejecucion paralela con async/await"),
      codeBlock([
        "// Iniciar las tasks ANTES de hacer await",
        "Task<string> p1 = ObtenerDatosAsync(\"url1\");",
        "Task<string> p2 = ObtenerDatosAsync(\"url2\");",
        "Task<string> p3 = ObtenerDatosAsync(\"url3\");",
        "",
        "// Esperar todas juntas (se ejecutan en paralelo)",
        "string[] resultados = await Task.WhenAll(p1, p2, p3);",
      ]),
      space(),
      infoBox(
        "Regla de oro",
        "Siempre que un metodo use await internamente, debe declararse con async. " +
        "Y siempre que llames a un metodo async, usa await para no bloquear el hilo.",
        LIGHT_GREEN, GREEN
      ),
      space(),
      new Paragraph({ children: [new PageBreak()] }),

      // ====== PUNTO 4 ======
      heading1("4. Paralelizacion de Tareas"),
      space(),
      para("La paralelizacion permite ejecutar multiples operaciones al mismo tiempo usando varios nucleos del procesador. En C# se usa el namespace System.Threading.Tasks."),
      space(),
      heading2("4.1 Parallel.For"),
      codeBlock([
        "Parallel.For(0, 10, i =>",
        "{",
        "    Console.WriteLine($\"Iteracion {i} en hilo {Thread.CurrentThread.ManagedThreadId}\");",
        "});",
      ]),
      space(),
      heading2("4.2 Parallel.ForEach"),
      codeBlock([
        "var lista = new List<string> { \"A\", \"B\", \"C\", \"D\" };",
        "",
        "Parallel.ForEach(lista, elemento =>",
        "{",
        "    Console.WriteLine($\"Procesando: {elemento}\");",
        "});",
      ]),
      space(),
      heading2("4.3 Parallel.Invoke"),
      codeBlock([
        "Parallel.Invoke(",
        "    () => GenerarReporte(),",
        "    () => EnviarCorreos(),",
        "    () => ActualizarCache()",
        ");",
      ]),
      space(),
      infoBox(
        "Cuando usar paralelizacion",
        "Usar Parallel.For/ForEach cuando las iteraciones son independientes entre si y " +
        "la cantidad de trabajo por iteracion justifica el costo de coordinar hilos. " +
        "No usar para operaciones de I/O (ahi prefiere async/await).",
        LIGHT_BLUE, BLUE
      ),
      space(),
      new Paragraph({ children: [new PageBreak()] }),

      // ====== PUNTO 5 ======
      heading1("5. Colecciones Concurrentes"),
      space(),
      para("Las colecciones concurrentes del namespace System.Collections.Concurrent son thread-safe por diseno, permitiendo que multiples hilos lean y escriban sin necesidad de locks manuales."),
      space(),
      summaryTable([
        ["ConcurrentDictionary<K,V>", "Diccionario thread-safe. Ideal para contadores compartidos y caches."],
        ["ConcurrentQueue<T>", "Cola FIFO thread-safe. Ideal para patron productor-consumidor."],
        ["ConcurrentStack<T>", "Pila LIFO thread-safe."],
        ["ConcurrentBag<T>", "Coleccion sin orden thread-safe. Ideal para multiples productores."],
        ["BlockingCollection<T>", "Envoltura con capacidad maxima y bloqueo automatico."],
      ]),
      space(),
      heading2("5.1 ConcurrentDictionary"),
      codeBlock([
        "var dict = new ConcurrentDictionary<string, int>();",
        "dict.TryAdd(\"clave\", 1);",
        "dict.AddOrUpdate(\"contador\", 1, (k, v) => v + 1); // atomico",
      ]),
      space(),
      heading2("5.2 ConcurrentQueue"),
      codeBlock([
        "var queue = new ConcurrentQueue<string>();",
        "queue.Enqueue(\"Pedido-001\");",
        "if (queue.TryDequeue(out string item))",
        "    Console.WriteLine(\"Procesado: \" + item);",
      ]),
      space(),
      heading2("5.3 BlockingCollection (Productor-Consumidor)"),
      codeBlock([
        "var bc = new BlockingCollection<string>(capacidad: 10);",
        "",
        "// Productor",
        "Task.Run(() => {",
        "    bc.Add(\"item1\");",
        "    bc.CompleteAdding();",
        "});",
        "",
        "// Consumidor",
        "Task.Run(() => {",
        "    foreach (var item in bc.GetConsumingEnumerable())",
        "        Console.WriteLine(\"Procesado: \" + item);",
        "});",
      ]),
      space(),
      new Paragraph({ children: [new PageBreak()] }),

      // ====== PUNTO 6 ======
      heading1("6. Prueba de Concepto"),
      space(),
      para("El siguiente programa integra todos los conceptos anteriores simulando un sistema de procesamiento de pedidos con tasks, async/await, paralelizacion y colecciones concurrentes."),
      space(),
      infoBox(
        "Como ejecutar el proyecto",
        "1. Abrir TasksParalelizacion.sln en Visual Studio 2022\n" +
        "2. Presionar Ctrl+F5 para ejecutar sin debug\n" +
        "3. Observar la salida en la consola mostrando los 6 puntos",
        LIGHT_BLUE, BLUE
      ),
      space(),
      codeBlock([
        "// Extracto clave de la prueba de concepto",
        "static async Task PruebaDeConceptoAsync()",
        "{",
        "    var pedidos = new ConcurrentBag<string>();",
        "",
        "    // Generar pedidos en paralelo",
        "    Parallel.For(1, 6, i => pedidos.Add($\"PEDIDO-{i:D3}\"));",
        "",
        "    // Procesar con Tasks async",
        "    var tareas = pedidos.Select(p => Task.Run(async () =>",
        "    {",
        "        await Task.Delay(new Random().Next(100, 400));",
        "        return $\"{p} -> COMPLETADO\";",
        "    })).ToList();",
        "",
        "    string[] resultados = await Task.WhenAll(tareas);",
        "    foreach (var r in resultados)",
        "        Console.WriteLine(r);",
        "}",
      ]),
      space(),
      space(),

      // ====== TABLA RESUMEN FINAL ======
      heading1("Resumen de Conceptos"),
      space(),
      summaryTable([
        ["Thread",              "Hilo del SO, bajo nivel, control manual del ciclo de vida"],
        ["Task",                "Abstraccion sobre el ThreadPool, eficiente y moderna"],
        ["Task<T>",             "Task con valor de retorno de tipo T"],
        ["async",               "Marca un metodo como asincrono, habilita uso de await"],
        ["await",               "Pausa el metodo sin bloquear el hilo del SO"],
        ["Task.WhenAll",        "Espera que todas las Tasks del grupo finalicen"],
        ["Task.WhenAny",        "Espera que cualquiera de las Tasks del grupo finalice"],
        ["Parallel.For",        "Ejecuta iteraciones de un bucle en paralelo"],
        ["Parallel.ForEach",    "Itera una coleccion de forma paralela"],
        ["ConcurrentDictionary","Diccionario thread-safe para acceso concurrente"],
        ["ConcurrentQueue",     "Cola FIFO thread-safe para patron productor-consumidor"],
        ["ConcurrentBag",       "Coleccion sin orden thread-safe para multiples productores"],
        ["BlockingCollection",  "Coleccion con capacidad y bloqueo automatico"],
      ]),
      space(),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("/mnt/user-data/outputs/TasksCSharp_Informe.docx", buffer);
  console.log("Documento creado: TasksCSharp_Informe.docx");
});
