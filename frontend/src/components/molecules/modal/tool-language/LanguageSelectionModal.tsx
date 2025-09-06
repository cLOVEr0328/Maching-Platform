import React, { useState } from "react";
import Button from "../../../atoms/Button";
import Input from "../../../atoms/Input";
import { Search, X } from "lucide-react";

interface LanguageSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedLanguages: string[]) => void;
  onBack: () => void;
  selectedLanguages: string[];
  onToggleLanguage: (language: string) => void;
  title: string;
  maxSelections?: number;
}

// Programming Languages organized by category
const PROGRAMMING_CATEGORIES = {
  "Programming Languages": [
    "JavaScript",
    "TypeScript",
    "Python",
    "Java",
    "C#",
    "C++",
    "C",
    "Go",
    "Rust",
    "Swift",
    "Kotlin",
    "Ruby",
    "PHP",
    "Scala",
    "Dart",
    "R",
    "MATLAB",
    "Perl",
    "Objective-C",
    "Assembly",
    "COBOL",
    "Fortran",
    "Pascal",
    "BASIC",
    "Lua",
    "Julia",
    "Elixir",
    "Clojure",
    "Haskell",
    "F#",
  ],
  Frameworks: [
    "React",
    "Vue.js",
    "Angular",
    "Next.js",
    "Nuxt.js",
    "Svelte",
    "Express.js",
    "Fastify",
    "Koa",
    "Django",
    "Flask",
    "FastAPI",
    "Spring Boot",
    "Spring Framework",
    "Laravel",
    "Symfony",
    "CodeIgniter",
    "ASP.NET Core",
    "ASP.NET MVC",
    "Blazor",
    "Ruby on Rails",
    "Sinatra",
    "Gin",
    "Echo",
    "Fiber",
    "Flutter",
    "React Native",
    "Xamarin",
    "Ionic",
    "Cordova",
    "Electron",
    "Tauri",
  ],
  Infrastructure: [
    "Docker",
    "Kubernetes",
    "AWS",
    "Azure",
    "Google Cloud Platform",
    "DigitalOcean",
    "Heroku",
    "Vercel",
    "Netlify",
    "Terraform",
    "Ansible",
    "Chef",
    "Puppet",
    "Jenkins",
    "GitLab CI",
    "GitHub Actions",
    "CircleCI",
    "Travis CI",
    "TeamCity",
    "Bamboo",
    "Nginx",
    "Apache",
    "IIS",
    "Caddy",
    "HAProxy",
    "Istio",
    "Linkerd",
    "Consul",
    "Vault",
    "Prometheus",
    "Grafana",
    "ELK Stack",
    "Splunk",
  ],
  Databases: [
    "MySQL",
    "PostgreSQL",
    "MongoDB",
    "Redis",
    "SQLite",
    "Oracle Database",
    "Microsoft SQL Server",
    "MariaDB",
    "Cassandra",
    "CouchDB",
    "Neo4j",
    "InfluxDB",
    "Elasticsearch",
    "DynamoDB",
    "Firebase Firestore",
    "Supabase",
    "PlanetScale",
    "CockroachDB",
    "TimescaleDB",
    "ClickHouse",
    "Snowflake",
    "BigQuery",
    "Redshift",
    "ScyllaDB",
    "ArangoDB",
    "RethinkDB",
    "RavenDB",
    "Couchbase",
  ],
  "Version Control Tools": [
    "Git",
    "GitHub",
    "GitLab",
    "Bitbucket",
    "SVN",
    "Mercurial",
    "Perforce",
    "Azure DevOps",
    "Gerrit",
    "Gitea",
    "Gogs",
    "SourceForge",
    "CodeCommit",
    "GitKraken",
    "SourceTree",
    "TortoiseGit",
    "SmartGit",
    "Fork",
    "GitHub Desktop",
    "GitLab Desktop",
  ],
};

const LanguageSelectionModal: React.FC<LanguageSelectionModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  onBack,
  selectedLanguages,
  onToggleLanguage,
  title,
  maxSelections,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  if (!isOpen) return null;

  const filteredCategories = Object.entries(PROGRAMMING_CATEGORIES).map(
    ([category, languages]) => {
      const filtered = languages.filter((language) =>
        language.toLowerCase().includes(searchTerm.toLowerCase())
      );
      return { category, languages: filtered };
    }
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl w-full max-w-3xl mx-4 overflow-hidden shadow-2xl">
        <div className="px-6 pt-5 pb-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search languages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="max-h-[50vh] overflow-y-auto">
            {filteredCategories.map(({ category, languages }) => {
              if (languages.length === 0) return null;

              return (
                <div key={category} className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">
                    {category}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {languages.map((language) => (
                      <label
                        key={language}
                        className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedLanguages.includes(language)}
                          onChange={() => onToggleLanguage(language)}
                          disabled={
                            maxSelections &&
                            selectedLanguages.length >= maxSelections &&
                            !selectedLanguages.includes(language)
                          }
                        />
                        <span className="text-sm text-gray-800">
                          {language}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onBack}>
            戻る
          </Button>
          <Button size="sm" onClick={() => onConfirm(selectedLanguages)}>
            次へ
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LanguageSelectionModal;
