using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace TasksParalelizacion
{
    class Program
    {
     
        static ConcurrentBag<string> resultadosConcurrentes = new ConcurrentBag<string>();
        static ConcurrentQueue<string> colaProcesamiento = new ConcurrentQueue<string>();
        static ConcurrentDictionary<string, int> contadorTareas = new ConcurrentDictionary<string, int>();

        static void DemostrarTasksYThreads()
        {
            Console.WriteLine("\n");
            Console.WriteLine("  PUNTO 1: Tasks vs Threads");
            Console.WriteLine("");

            // Thread: hilo del SO, control manual
            Thread hilo = new Thread(() =>
            {
                Console.WriteLine($"  [Thread] Ejecutando en hilo ID: {Thread.CurrentThread.ManagedThreadId}");
                Thread.Sleep(200);
                Console.WriteLine($"  [Thread] Finalizado.");
            });
            hilo.Start();
            hilo.Join(); // esperar a que termine

            // Task: usa el ThreadPool, mas eficiente
            Task tarea = Task.Run(() =>
            {
                Console.WriteLine($"  [Task]   Ejecutando en hilo ID: {Thread.CurrentThread.ManagedThreadId}");
                Thread.Sleep(200);
                Console.WriteLine($"  [Task]   Finalizada.");
            });
            tarea.Wait(); // esperar a que termine

            Console.WriteLine("\n  Diferencias clave:");
            Console.WriteLine("  - Thread: control manual del ciclo de vida");
            Console.WriteLine("  - Task:   administrada por el ThreadPool automaticamente");
            Console.WriteLine("  - Task:   soporta valores de retorno (Task<T>)");
            Console.WriteLine("  - Task:   soporta async/await de forma nativa");
        }

        
        // PUNTO 2: Como se usan los Tasks
        
        static async Task DemostrarUsoDeTasksAsync()
        {
            Console.WriteLine("\n");
            Console.WriteLine("  PUNTO 2: Uso de Tasks");
            Console.WriteLine("");

            // Task sin retorno
            Task t1 = Task.Run(() =>
            {
                Thread.Sleep(300);
                Console.WriteLine("  [Task sin retorno] completada.");
            });

            // Task con valor de retorno
            Task<int> t2 = Task.Run(() =>
            {
                Thread.Sleep(200);
                return 42;
            });

            // Task<string> con retorno de texto
            Task<string> t3 = Task.Run(() =>
            {
                Thread.Sleep(100);
                return "Hola desde Task<string>";
            });

            // Esperar todas las tasks al mismo tiempo
            await Task.WhenAll(t1, t2, t3);

            Console.WriteLine($"  Resultado Task<int>:    {t2.Result}");
            Console.WriteLine($"  Resultado Task<string>: {t3.Result}");

            // Task.WhenAny: esperar la primera que termine
            Task<int> rapida = Task.Run(async () => { await Task.Delay(100); return 1; });
            Task<int> lenta  = Task.Run(async () => { await Task.Delay(500); return 2; });
            Task<int> primera = (Task<int>)await Task.WhenAny(rapida, lenta);
            Console.WriteLine($"  Primera en terminar (WhenAny): {primera.Result}");

            // Task.Delay (no bloquea el hilo)
            Console.WriteLine("  Esperando 300ms con Task.Delay (sin bloquear)...");
            await Task.Delay(300);
            Console.WriteLine("  Espera completada.");
        }

        
        // PUNTO 3: async y await
        // async  = marca el metodo como asincrono
        // await  = pausa ejecucion SIN bloquear el hilo hasta que termine la Task
        
        static async Task<string> SimularPeticionWebAsync(string url, int latenciaMs)
        {
            Console.WriteLine($"  [async] Iniciando peticion a: {url}");
            await Task.Delay(latenciaMs); // simula latencia de red sin bloquear
            return $"Respuesta OK de {url} ({latenciaMs}ms)";
        }

        static async Task DemostrarAsyncAwaitAsync()
        {
            Console.WriteLine("\n");
            Console.WriteLine("  PUNTO 3: async y await");
            Console.WriteLine("");

            // Ejecucion secuencial con await
            string r1 = await SimularPeticionWebAsync("https://api.ejemplo.com/datos", 300);
            Console.WriteLine($"  {r1}");

            string r2 = await SimularPeticionWebAsync("https://api.ejemplo.com/usuarios", 200);
            Console.WriteLine($"  {r2}");

            // Ejecucion paralela iniciando las tasks antes de hacer await
            Console.WriteLine("\n  Ejecutando 3 peticiones en paralelo con async/await:");
            Task<string> p1 = SimularPeticionWebAsync("https://servicio1.com", 400);
            Task<string> p2 = SimularPeticionWebAsync("https://servicio2.com", 250);
            Task<string> p3 = SimularPeticionWebAsync("https://servicio3.com", 350);

            string[] resultados = await Task.WhenAll(p1, p2, p3);
            foreach (var r in resultados)
                Console.WriteLine($"  {r}");
        }

        /
        // PUNTO 4: Paralelizacion de tareas
        ´¿
        static void DemostrarParalelizacion()
        {
            Console.WriteLine("\n");
            Console.WriteLine("  PUNTO 4: Paralelizacion de Tareas");
            Console.WriteLine("");

            // Parallel.For: ejecuta iteraciones en paralelo
            Console.WriteLine("\n  Parallel.For (0 a 4):");
            Parallel.For(0, 5, i =>
            {
                Console.WriteLine($"    Iteracion {i} | Hilo: {Thread.CurrentThread.ManagedThreadId}");
                Thread.Sleep(50);
            });

            // Parallel.ForEach: itera coleccion en paralelo
            Console.WriteLine("\n  Parallel.ForEach sobre lista de ciudades:");
            var ciudades = new List<string> { "Guatemala", "Ciudad de Mexico", "Bogota", "Lima", "Santiago" };
            Parallel.ForEach(ciudades, ciudad =>
            {
                Thread.Sleep(80);
                Console.WriteLine($"    Procesando: {ciudad} | Hilo: {Thread.CurrentThread.ManagedThreadId}");
            });

            // Parallel.Invoke: ejecutar acciones diferentes en paralelo
            Console.WriteLine("\n  Parallel.Invoke (3 acciones distintas):");
            Parallel.Invoke(
                () => { Thread.Sleep(100); Console.WriteLine("    Accion 1: Generar reporte"); },
                () => { Thread.Sleep(150); Console.WriteLine("    Accion 2: Enviar correos"); },
                () => { Thread.Sleep(50);  Console.WriteLine("    Accion 3: Actualizar cache"); }
            );
        }

        // PUNTO 5: Colecciones concurrentes
        static void DemostrarColeccionesConcurrentes()
        {
            Console.WriteLine("\n");
            Console.WriteLine("  PUNTO 5: Colecciones Concurrentes");
            Console.WriteLine("");

            // ConcurrentDictionary: diccionario thread-safe
            Console.WriteLine("\n  ConcurrentDictionary:");
            var dict = new ConcurrentDictionary<string, int>();

            Parallel.For(0, 5, i =>
            {
                dict.TryAdd($"clave{i}", i * 10);
                dict.AddOrUpdate("contador", 1, (k, v) => v + 1);
            });

            foreach (var kv in dict)
                Console.WriteLine($"    {kv.Key}: {kv.Value}");

            // ConcurrentQueue: cola FIFO thread-safe
            Console.WriteLine("\n  ConcurrentQueue (FIFO):");
            var queue = new ConcurrentQueue<string>();
            queue.Enqueue("Pedido-001");
            queue.Enqueue("Pedido-002");
            queue.Enqueue("Pedido-003");

            while (queue.TryDequeue(out string pedido))
                Console.WriteLine($"    Procesado: {pedido}");

            // ConcurrentBag: coleccion sin orden thread-safe
            Console.WriteLine("\n  ConcurrentBag (multiproductor):");
            var bag = new ConcurrentBag<int>();
            Parallel.For(0, 6, i => bag.Add(i * i));
            Console.WriteLine($"    Elementos en bag: {string.Join(", ", bag)}");

            // BlockingCollection: productor-consumidor
            Console.WriteLine("\n  BlockingCollection (Productor-Consumidor):");
            var bc = new BlockingCollection<string>(capacidad: 3);

            Task productor = Task.Run(() =>
            {
                for (int i = 1; i <= 4; i++)
                {
                    bc.Add($"Item-{i}");
                    Console.WriteLine($"    [Productor] agrego Item-{i}");
                    Thread.Sleep(80);
                }
                bc.CompleteAdding();
            });

            Task consumidor = Task.Run(() =>
            {
                foreach (var item in bc.GetConsumingEnumerable())
                {
                    Console.WriteLine($"    [Consumidor] proceso {item}");
                    Thread.Sleep(120);
                }
            });

            Task.WaitAll(productor, consumidor);
        }

        // 
        // PUNTO 6: Prueba de concepto completa
        // 
        static async Task PruebaDeConceptoAsync()
        {
            Console.WriteLine("\n");
            Console.WriteLine("  PUNTO 6: Prueba de Concepto Completa");
            Console.WriteLine("");
            Console.WriteLine("  Simulando sistema de procesamiento de pedidos\n");

            // Paso 1: Generar pedidos concurrentemente
            var pedidos = new ConcurrentBag<string>();
            Parallel.For(1, 6, i =>
            {
                string pedido = $"PEDIDO-{i:D3}";
                pedidos.Add(pedido);
                Console.WriteLine($"  [Generacion] {pedido} creado en hilo {Thread.CurrentThread.ManagedThreadId}");
            });

            // Paso 2: Procesar pedidos con Tasks async
            Console.WriteLine("\n  Procesando pedidos de forma asincrona...");
            var tareasProcesamiento = new List<Task<string>>();

            foreach (var pedido in pedidos)
            {
                int delay = new Random().Next(100, 400);
                tareasProcesamiento.Add(Task.Run(async () =>
                {
                    await Task.Delay(delay);
                    contadorTareas.AddOrUpdate("procesados", 1, (k, v) => v + 1);
                    return $"{pedido} -> COMPLETADO ({delay}ms)";
                }));
            }

            string[] resultadosPedidos = await Task.WhenAll(tareasProcesamiento);

            // Paso 3: Mostrar resultados
            Console.WriteLine("\n  Resultados finales:");
            foreach (var r in resultadosPedidos)
                Console.WriteLine($"    {r}");

            int total = contadorTareas.GetValueOrDefault("procesados", 0);
            Console.WriteLine($"\n  Total pedidos procesados: {total}");
            Console.WriteLine("  Sistema finalizado correctamente.");
        }

        // 
        // METODO PRINCIPAL
        // 
        static async Task Main(string[] args)
        {
            Console.WriteLine(");
            Console.WriteLine("    TASKS EN C# Y PARALELIZACION                ");
            Console.WriteLine("  Demostracion completa de conceptos           ");
            Console.WriteLine("");

            DemostrarTasksYThreads();
            await DemostrarUsoDeTasksAsync();
            await DemostrarAsyncAwaitAsync();
            DemostrarParalelizacion();
            DemostrarColeccionesConcurrentes();
            await PruebaDeConceptoAsync();

            Console.WriteLine("\n");
            Console.WriteLine("   FIN DE LA DEMOSTRACION                      ");
            Console.WriteLine("");
        }
    }
}
