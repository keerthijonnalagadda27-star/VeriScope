package com.veriscope.dsa_service;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/dsa")

public class DsaController {
    @GetMapping("/health")
    public Map<String,String>health(){
        Map<String,String>response=new HashMap<>();
        response.put("status","VeriScope DSA service is running");
        response.put("service","SpreadGraph + BFS");
        return response;
    }
    @SuppressWarnings("unchecked")
//   ee supresswarnings anedi hides the compiler warning about the type cast.
    @PostMapping("/spread")
    public Map<String, Object> buildSpreadGraph(@RequestBody Map<String, Object> body) {
        List<Map<String, Object>> articles = (List<Map<String, Object>>) body.get("articles");
        Map<String, Object> response = new HashMap<>();

        if (articles == null || articles.isEmpty()) {
            response.put("nodes", new ArrayList<>());
            response.put("edges", new ArrayList<>());
            response.put("spread_path", new ArrayList<>());
            response.put("origin", null);
            return response;
        }

        SpreadGraph graph = new SpreadGraph();
        for (int i = 0; i < articles.size(); i++) {
            Map<String, Object> a = articles.get(i);
            graph.addNode(new ArticleNode(
                    (String) a.get("domain"), (String) a.get("title"), (String) a.get("url"),
                    (String) a.get("published_at"), (String) a.get("source"), i == 0));
        }

        String originDomain = (String) articles.get(0).get("domain");
        for (int i = 1; i < articles.size(); i++) {
            String child = (String) articles.get(i).get("domain");
            String parent = (String) articles.get(i).get("parent");
            graph.addEdge(parent != null ? parent : originDomain, child);
        }

        LinkedHashMap<String, Integer> levels = graph.bfsLevels(originDomain);

        List<Map<String, Object>> nodeList = new ArrayList<>();
        for (ArticleNode node : graph.getNodes().values()) {
            Map<String, Object> m = new HashMap<>();
            m.put("id", node.getDomain());
            m.put("label", node.getSource());
            m.put("domain", node.getDomain());
            m.put("published_at", node.getPublishedAt());
            m.put("url", node.getUrl());
            m.put("is_origin", node.isOrigin());
            m.put("level", levels.getOrDefault(node.getDomain(), -1));
            nodeList.add(m);
        }

        List<Map<String, String>> edgeList = new ArrayList<>();
        for (Map.Entry<String, List<String>> entry : graph.getAdjacencyList().entrySet()) {
            for (String target : entry.getValue()) {
                Map<String, String> e = new HashMap<>();
                e.put("from", entry.getKey());
                e.put("to", target);
                edgeList.add(e);
            }
        }

        Map<String, Object> originInfo = new HashMap<>();
        originInfo.put("domain", articles.get(0).get("domain"));
        originInfo.put("source", articles.get(0).get("source"));
        originInfo.put("published_at", articles.get(0).get("published_at"));
        originInfo.put("url", articles.get(0).get("url"));

        response.put("nodes", nodeList);
        response.put("edges", edgeList);
        response.put("spread_path", new ArrayList<>(levels.keySet()));
        response.put("max_depth", Collections.max(levels.values()));
        response.put("origin", originInfo);
        response.put("total_nodes", nodeList.size());
        return response;
    }

}
