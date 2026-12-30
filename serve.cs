using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;

class WeatherMapServer {
    static readonly string Root = AppDomain.CurrentDomain.BaseDirectory;
    static readonly Dictionary<string, string[]> Files = new Dictionary<string, string[]> {
        {"/", new[]{"index.html","text/html; charset=utf-8"}},
        {"/index.html", new[]{"index.html","text/html; charset=utf-8"}},
        {"/app.css", new[]{"app.css","text/css; charset=utf-8"}},
        {"/app.js", new[]{"app.js","application/javascript; charset=utf-8"}},
        {"/manifest.json", new[]{"manifest.json","application/manifest+json; charset=utf-8"}},
        {"/sw.js", new[]{"sw.js","application/javascript; charset=utf-8"}},
        {"/service-worker.js", new[]{"service-worker.js","application/javascript; charset=utf-8"}},
        {"/icon.svg", new[]{"icon.svg","image/svg+xml"}},
        {"/icon-192.png", new[]{"icon-192.png","image/png"}},
        {"/icon.png", new[]{"icon.png","image/png"}},
        {"/icons/icon-192.png", new[]{"icons/icon-192.png","image/png"}},
        {"/icons/icon-512.png", new[]{"icons/icon-512.png","image/png"}},
        {"/vendor/leaflet.css", new[]{"vendor/leaflet.css","text/css; charset=utf-8"}},
        {"/vendor/leaflet.js", new[]{"vendor/leaflet.js","application/javascript; charset=utf-8"}},
        {"/data/world.js", new[]{"data/world.js","application/javascript; charset=utf-8"}}
    };
    static void Reply(Stream stream, int code, string type, byte[] data) {
        string reason = code == 200 ? "OK" : code == 404 ? "Not Found" : "Request Failed";
        byte[] head = Encoding.ASCII.GetBytes("HTTP/1.1 " + code + " " + reason +
            "\r\nContent-Type: " + type + "\r\nContent-Length: " + data.Length +
            "\r\nConnection: close\r\n\r\n");
        stream.Write(head, 0, head.Length);
        stream.Write(data, 0, data.Length);
        stream.Flush();
    }
    static void Handle(object state) {
        using (TcpClient client = (TcpClient)state) {
            try {
                client.ReceiveTimeout = 5000;
                using (NetworkStream stream = client.GetStream()) {
                    StreamReader reader = new StreamReader(stream, Encoding.ASCII);
                    string line = reader.ReadLine();
                    if (String.IsNullOrEmpty(line)) return;
                    for (int i=0; i<64; i++) {
                        if (String.IsNullOrEmpty(reader.ReadLine())) break;
                    }
                    string[] parts = line.Split(' ');
                    if (parts.Length < 2 || parts[0] != "GET") return;
                    string target = parts[1];
                    int q = target.IndexOf('?');
                    string route = q < 0 ? target : target.Substring(0,q);
                    string query = q < 0 ? "" : target.Substring(q);
                    if (route == "/viewer-config.json") {
                        Reply(stream,200,"application/json",Encoding.UTF8.GetBytes("{\"localProxy\":true}"));
                    } else if (Files.ContainsKey(route)) {
                        string[] item = Files[route];
                        Reply(stream,200,item[1],File.ReadAllBytes(Path.Combine(Root,item[0])));
                    } else if ((route == "/api/forecast" || route == "/api/geocode") && target.Length <= 12000) {
                        string upstream = route == "/api/forecast" ?
                            "https://api.open-meteo.com/v1/forecast" :
                            "https://geocoding-api.open-meteo.com/v1/search";
                        try {
                            HttpWebRequest req = (HttpWebRequest)WebRequest.Create(upstream + query);
                            req.UserAgent = "AerisWeatherViewer/1.0";
                            req.Timeout = 35000;
                            using (WebResponse res = req.GetResponse())
                            using (Stream input = res.GetResponseStream())
                            using (MemoryStream buffer = new MemoryStream()) {
                                input.CopyTo(buffer);
                                Reply(stream,200,"application/json; charset=utf-8",buffer.ToArray());
                            }
                        } catch (WebException) {
                            Reply(stream,502,"application/json",Encoding.UTF8.GetBytes(
                                "{\"error\":true,\"reason\":\"Weather service unreachable from computer\"}"));
                        }
                    } else {
                        Reply(stream,404,"text/plain",Encoding.UTF8.GetBytes("Not found"));
                    }
                }
            } catch (Exception) { }
        }
    }
    static void Main(string[] args) {
        ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072;
        bool test = args.Length > 0 && args[0] == "--test";
        TcpListener server = new TcpListener(test ? IPAddress.Loopback : IPAddress.Any, test ? 18080 : 8080);
        server.Start();
        Console.WriteLine("Weather Map Viewer");
        Console.WriteLine("Computer: http://127.0.0.1:" + (test ? 18080 : 8080));
        if (!test) {
            try {
                foreach (IPAddress ip in Dns.GetHostAddresses(Dns.GetHostName()))
                    if (ip.AddressFamily == AddressFamily.InterNetwork && !IPAddress.IsLoopback(ip))
                        Console.WriteLine("Phone on same Wi-Fi: http://" + ip + ":8080");
            } catch (Exception) { }
            Console.WriteLine("Use ipconfig if the Wi-Fi address differs. Ctrl+C stops the server.");
        }
        try {
            while (true) {
                TcpClient client = server.AcceptTcpClient();
                ThreadPool.QueueUserWorkItem(Handle, client);
            }
        } finally { server.Stop(); }
    }
}

