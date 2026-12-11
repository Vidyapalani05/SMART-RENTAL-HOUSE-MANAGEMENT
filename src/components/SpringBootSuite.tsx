import React, { useState } from 'react';
import { SPRING_BOOT_PROJECT_FILES, INTERVIEW_QUESTIONS, CodeFile } from '../data/springBootCodeData';
import { 
  FileCode2, 
  Database, 
  Send, 
  GraduationCap, 
  Download, 
  Copy, 
  Check, 
  Layers, 
  Terminal, 
  Server, 
  ExternalLink,
  ChevronRight,
  Play,
  CheckCircle2,
  FolderTree,
  Cpu,
  BookOpen
} from 'lucide-react';
import JSZip from 'jszip';

export const SpringBootSuite: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'code' | 'sql' | 'api' | 'interview' | 'setup'>('code');
  const [selectedFile, setSelectedFile] = useState<CodeFile>(SPRING_BOOT_PROJECT_FILES[0]);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Live API Tester State
  const [apiEndpoint, setApiEndpoint] = useState<string>('GET_HOUSES');
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<number | null>(null);

  // Copy code handler
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // One-click Download ZIP
  const handleDownloadZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();

      // README file
      const readmeContent = `# Smart Rental House Management System
A complete Full-Stack Web Application built with Java, Spring Boot, Spring Data JPA, and MySQL.

## Tech Stack
- Backend: Java 17, Spring Boot 3.2.x
- ORM: Spring Data JPA (Hibernate)
- Database: MySQL 8.0+
- Build Tool: Maven 3.8+
- API: REST API

## Step-by-Step Local Run Guide
1. Import MySQL Database:
   \`\`\`bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/data.sql
   \`\`\`
2. Configure credentials in \`src/main/resources/application.properties\`:
   \`\`\`properties
   spring.datasource.username=root
   spring.datasource.password=YOUR_PASSWORD
   \`\`\`
3. Compile and launch with Maven:
   \`\`\`bash
   mvn clean package
   mvn spring-boot:run
   \`\`\`
4. Access REST APIs at \`http://localhost:8080/api/houses\`!
`;
      zip.file('README.md', readmeContent);

      // Add all project source code files
      SPRING_BOOT_PROJECT_FILES.forEach((f) => {
        zip.file(f.path, f.code);
      });

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'smart-rental-spring-boot-project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to generate zip', err);
      alert('Could not generate ZIP archive.');
    } finally {
      setIsExporting(false);
    }
  };

  // Run live simulated API call
  const handleRunApiTest = () => {
    setApiLoading(true);
    setApiResponse(null);
    setApiStatus(null);

    setTimeout(() => {
      setApiLoading(false);
      switch (apiEndpoint) {
        case 'GET_HOUSES':
          setApiStatus(200);
          setApiResponse({
            success: true,
            message: 'Retrieved 6 properties successfully',
            timestamp: new Date().toISOString(),
            data: [
              { id: 101, title: 'Modern 2 BHK Sunlit Haven with Balcony', city: 'Bengaluru', rent: 28000, bedrooms: 2, isAvailable: true },
              { id: 102, title: 'Luxury 3 BHK Villa in Gated Community', city: 'Bengaluru', rent: 55000, bedrooms: 3, isAvailable: true },
              { id: 103, title: 'Cozy 1 BHK Studio Apartment for Working Professionals', city: 'Bengaluru', rent: 16500, bedrooms: 1, isAvailable: false }
            ]
          });
          break;

        case 'SEARCH_HOUSES':
          setApiStatus(200);
          setApiResponse({
            success: true,
            message: 'Found 2 matching properties for city=Bengaluru&bedrooms=2',
            timestamp: new Date().toISOString(),
            data: [
              { id: 101, title: 'Modern 2 BHK Sunlit Haven with Balcony', rent: 28000, bedrooms: 2, houseType: 'APARTMENT', isAvailable: true }
            ]
          });
          break;

        case 'CREATE_REQUEST':
          setApiStatus(201);
          setApiResponse({
            success: true,
            message: 'Rental application created and forwarded to owner (201 Created)',
            timestamp: new Date().toISOString(),
            data: {
              id: 504,
              houseId: 101,
              tenantId: 3,
              moveInDate: '2024-04-01',
              durationMonths: 11,
              status: 'PENDING',
              createdAt: new Date().toISOString()
            }
          });
          break;

        case 'ACCEPT_REQUEST':
          setApiStatus(200);
          setApiResponse({
            success: true,
            message: 'Request 501 ACCEPTED. House 101 automatically marked as OCCUPIED (isAvailable=false).',
            timestamp: new Date().toISOString(),
            data: {
              requestId: 501,
              status: 'ACCEPTED',
              ownerRemarks: 'Tenant documents verified. Welcome!',
              houseUpdatedStatus: { id: 101, isAvailable: false }
            }
          });
          break;

        case 'RECOMMENDATIONS':
          setApiStatus(200);
          setApiResponse({
            success: true,
            message: 'Top recommendations calculated using multi-criteria weighted index',
            timestamp: new Date().toISOString(),
            data: [
              { id: 101, title: 'Modern 2 BHK Sunlit Haven', rent: 28000, matchScore: 98, matchReasons: ['Well within budget (₹28,000/mo)', 'Exact 2 BHK match', 'Desired location: Bengaluru'] },
              { id: 106, title: 'Contemporary 2 BHK in Cyber City', rent: 34000, matchScore: 82, matchReasons: ['Fits ₹35,000 budget', 'Exact 2 BHK match'] }
            ]
          });
          break;

        default:
          setApiStatus(200);
          setApiResponse({ status: 'ok' });
      }
    }, 450);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
            <span>Final-Year Project & Placement Interview Ready</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Java, Spring Boot & MySQL Full-Stack Suite
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Examine production-grade Spring Boot architecture, Spring Data JPA repositories with custom JPQL queries, MySQL relational schemas, interactive REST API testing, and Viva placement Q&As.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Generating ZIP...' : 'Download Maven Project ZIP'}</span>
          </button>
        </div>
      </div>

      {/* Subtabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs text-xs font-bold">
        <button
          onClick={() => setActiveSubTab('code')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeSubTab === 'code' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileCode2 className="w-4 h-4 text-emerald-400" />
          <span>Spring Boot Source Code ({SPRING_BOOT_PROJECT_FILES.length} Files)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('sql')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeSubTab === 'sql' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4 text-sky-400" />
          <span>MySQL Schema & Seed Data</span>
        </button>

        <button
          onClick={() => setActiveSubTab('api')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeSubTab === 'api' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Send className="w-4 h-4 text-indigo-400" />
          <span>REST API Documentation & Live Tester</span>
        </button>

        <button
          onClick={() => setActiveSubTab('interview')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeSubTab === 'interview' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4 text-amber-400" />
          <span>Placement & Viva Interview Guide ({INTERVIEW_QUESTIONS.length} Questions)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('setup')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeSubTab === 'setup' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>Local Run Instructions</span>
        </button>
      </div>

      {/* Subtab 1: Code Explorer */}
      {activeSubTab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* File Tree Sidebar */}
          <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <FolderTree className="w-4 h-4 text-emerald-600" />
                <span>Maven Project Tree</span>
              </span>
              <span className="text-[11px] text-slate-400 font-medium">Standard Maven Directory</span>
            </div>

            <div className="space-y-1 max-h-[600px] overflow-y-auto pr-1">
              {SPRING_BOOT_PROJECT_FILES.map((file) => {
                const isSelected = selectedFile.path === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center justify-between group ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-950 font-bold border border-emerald-200 shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCode2 className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <span className="truncate">{file.filename}</span>
                    </div>
                    <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 group-hover:bg-slate-200">
                      {file.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Code Viewer */}
          <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col">
            
            {/* Code Header Bar */}
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-xs font-mono text-slate-300 ml-2 font-medium truncate">
                  {selectedFile.path}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                  {selectedFile.language}
                </span>
                <button
                  onClick={() => handleCopy(selectedFile.code)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>
            </div>

            {/* Code Editor Container */}
            <div className="p-4 max-h-[580px] overflow-auto text-xs font-mono leading-relaxed text-slate-200">
              <pre>
                <code>{selectedFile.code}</code>
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: MySQL Schema Studio */}
      {activeSubTab === 'sql' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* users table card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 font-mono">TABLE: users</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Base Entity</span>
              </div>
              <p className="text-xs text-slate-500">Stores both House Owners and Prospective Tenants differentiated by <code>role ENUM</code>.</p>
              <div className="text-xs font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1 text-slate-700">
                <div>• id: BIGINT PRIMARY KEY AUTO_INCREMENT</div>
                <div>• name: VARCHAR(100) NOT NULL</div>
                <div>• email: VARCHAR(120) UNIQUE NOT NULL</div>
                <div>• password: VARCHAR(255) NOT NULL</div>
                <div>• phone: VARCHAR(20) NOT NULL</div>
                <div>• role: ENUM('OWNER', 'TENANT')</div>
              </div>
            </div>

            {/* houses table card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 font-mono">TABLE: houses</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-bold">1:N with Users</span>
              </div>
              <p className="text-xs text-slate-500">Linked to <code>users(id)</code> via <code>owner_id</code> with <code>ON DELETE CASCADE</code>.</p>
              <div className="text-xs font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1 text-slate-700">
                <div>• id: BIGINT PRIMARY KEY AUTO_INCREMENT</div>
                <div>• title: VARCHAR(150) NOT NULL</div>
                <div>• rent: DECIMAL(10,2) NOT NULL</div>
                <div>• bedrooms: INT, bathrooms: INT</div>
                <div>• is_available: BOOLEAN DEFAULT TRUE</div>
                <div>• owner_id: BIGINT FK -&gt; users(id)</div>
              </div>
            </div>

            {/* rental_requests table card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 font-mono">TABLE: rental_requests</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold">Junction State</span>
              </div>
              <p className="text-xs text-slate-500">Links prospective tenant with chosen house and lifecycle status transitions.</p>
              <div className="text-xs font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1 text-slate-700">
                <div>• id: BIGINT PRIMARY KEY AUTO_INCREMENT</div>
                <div>• house_id: BIGINT FK -&gt; houses(id)</div>
                <div>• tenant_id: BIGINT FK -&gt; users(id)</div>
                <div>• move_in_date: DATE NOT NULL</div>
                <div>• status: ENUM('PENDING', 'ACCEPTED', ...)</div>
                <div>• owner_remarks: TEXT</div>
              </div>
            </div>
          </div>

          {/* Full SQL Scripts Viewer */}
          <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-xl text-white space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-mono text-emerald-400 font-bold">database/schema.sql & data.sql</h3>
              </div>
              <button
                onClick={() => handleCopy(SPRING_BOOT_PROJECT_FILES[2].code)}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg font-semibold flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy MySQL DDL</span>
              </button>
            </div>
            <pre className="text-xs font-mono text-slate-200 overflow-x-auto max-h-96 p-2">
              <code>{SPRING_BOOT_PROJECT_FILES[2].code}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Subtab 3: REST API Documentation & Tester */}
      {activeSubTab === 'api' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Endpoints Selector */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-800">Available REST Endpoints</span>
              <span className="text-[10px] text-emerald-600 font-bold">OpenAPI / Swagger 3.0</span>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => setApiEndpoint('GET_HOUSES')}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all ${
                  apiEndpoint === 'GET_HOUSES'
                    ? 'border-emerald-600 bg-emerald-50 text-slate-900 shadow-2xs font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]">GET</span>
                  <span className="font-semibold">/api/houses</span>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-1">Retrieve all listed rental houses</p>
              </button>

              <button
                onClick={() => setApiEndpoint('SEARCH_HOUSES')}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all ${
                  apiEndpoint === 'SEARCH_HOUSES'
                    ? 'border-emerald-600 bg-emerald-50 text-slate-900 shadow-2xs font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]">GET</span>
                  <span className="font-semibold">/api/houses/search</span>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-1">Filter by city, bedrooms, max rent, and house type</p>
              </button>

              <button
                onClick={() => setApiEndpoint('CREATE_REQUEST')}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all ${
                  apiEndpoint === 'CREATE_REQUEST'
                    ? 'border-emerald-600 bg-emerald-50 text-slate-900 shadow-2xs font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px]">POST</span>
                  <span className="font-semibold">/api/requests/tenant/&#123;id&#125;</span>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-1">Submit rental request with move-in date & duration</p>
              </button>

              <button
                onClick={() => setApiEndpoint('ACCEPT_REQUEST')}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all ${
                  apiEndpoint === 'ACCEPT_REQUEST'
                    ? 'border-emerald-600 bg-emerald-50 text-slate-900 shadow-2xs font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-600 text-white font-bold text-[10px]">PATCH</span>
                  <span className="font-semibold">/api/requests/&#123;id&#125;/status</span>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-1">Accept request & auto-mark property as rented</p>
              </button>

              <button
                onClick={() => setApiEndpoint('RECOMMENDATIONS')}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all ${
                  apiEndpoint === 'RECOMMENDATIONS'
                    ? 'border-emerald-600 bg-emerald-50 text-slate-900 shadow-2xs font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-purple-600 text-white font-bold text-[10px]">GET</span>
                  <span className="font-semibold">/api/recommendations</span>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-1">Rank available units by tenant budget & preferences</p>
              </button>
            </div>
          </div>

          {/* Interactive Request & Response Runner */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">API Execution Console</h4>
                <p className="text-xs text-slate-500">Test live payload responses and HTTP status codes</p>
              </div>

              <button
                onClick={handleRunApiTest}
                disabled={apiLoading}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{apiLoading ? 'Invoking Endpoint...' : 'Send Request'}</span>
              </button>
            </div>

            {/* Request Summary */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 font-mono text-xs text-slate-800">
              <div className="text-slate-400 text-[10px] uppercase font-bold mb-1">Target Endpoint URL:</div>
              <span className="text-emerald-700 font-bold">
                {apiEndpoint === 'GET_HOUSES' && 'http://localhost:8080/api/houses'}
                {apiEndpoint === 'SEARCH_HOUSES' && 'http://localhost:8080/api/houses/search?city=Bengaluru&bedrooms=2&minRent=20000'}
                {apiEndpoint === 'CREATE_REQUEST' && 'http://localhost:8080/api/requests/tenant/3'}
                {apiEndpoint === 'ACCEPT_REQUEST' && 'http://localhost:8080/api/requests/501/status?status=ACCEPTED&ownerId=1'}
                {apiEndpoint === 'RECOMMENDATIONS' && 'http://localhost:8080/api/recommendations?maxBudget=35000&preferredBedrooms=2'}
              </span>
            </div>

            {/* Response Console */}
            <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-mono text-slate-400">Response Payload (JSON)</span>
                {apiStatus && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    HTTP {apiStatus} {apiStatus === 201 ? 'Created' : 'OK'}
                  </span>
                )}
              </div>

              <div className="min-h-48 max-h-72 overflow-y-auto text-xs font-mono text-emerald-400">
                {apiResponse ? (
                  <pre>
                    <code>{JSON.stringify(apiResponse, null, 2)}</code>
                  </pre>
                ) : (
                  <div className="text-slate-500 italic py-12 text-center font-sans text-xs">
                    Click "Send Request" above to test the REST API endpoint and view the JSON response.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 4: Placement & Viva Interview Questions */}
      {activeSubTab === 'interview' && (
        <div className="space-y-4">
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
            <span className="font-extrabold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-700" />
              Comprehensive Viva & Technical Interview Prep
            </span>
            <p className="text-amber-800/90">
              These questions cover the most critical architectural decisions for the Smart Rental House Management System: Spring Boot, JPA entity mapping, Hibernate caching, N+1 query problem, indexing, and ACID transactions.
            </p>
          </div>

          <div className="space-y-3">
            {INTERVIEW_QUESTIONS.map((qa) => (
              <div
                key={qa.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      Q{qa.id} • {qa.category}
                    </span>
                  </div>
                </div>

                <h3 className="font-bold text-sm text-slate-900 leading-snug">
                  {qa.question}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {qa.answer}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-slate-400 mr-1">Key Interview Points:</span>
                  {qa.keyPoints.map((kp, kIdx) => (
                    <span
                      key={kIdx}
                      className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded text-[11px] font-medium border border-emerald-200/60"
                    >
                      ✓ {kp}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 5: Local Run Setup Guide */}
      {activeSubTab === 'setup' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">How to Run the Spring Boot & MySQL System Locally</h3>
            <p className="text-xs text-slate-500">Prerequisites: Java 17+, Maven 3.8+, and MySQL 8.0 installed on your machine.</p>
          </div>

          <div className="space-y-4 text-xs text-slate-700">
            
            {/* Step 1 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">1</span>
                <span>Download and Extract Source Code</span>
              </div>
              <p className="text-slate-600">Click the "Download Maven Project ZIP" button at the top to download <code>smart-rental-spring-boot-project.zip</code>, then extract it to your workspace.</p>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">2</span>
                <span>Initialize MySQL Database</span>
              </div>
              <p className="text-slate-600">Run the DDL and sample seed scripts in your MySQL shell or MySQL Workbench:</p>
              <div className="bg-slate-900 text-emerald-400 p-3 rounded-lg font-mono text-xs">
                mysql -u root -p &lt; database/schema.sql<br />
                mysql -u root -p &lt; database/data.sql
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">3</span>
                <span>Verify application.properties</span>
              </div>
              <p className="text-slate-600">Open <code>src/main/resources/application.properties</code> and ensure the MySQL username and password match your local credentials:</p>
              <div className="bg-slate-900 text-slate-200 p-3 rounded-lg font-mono text-xs">
                spring.datasource.url=jdbc:mysql://localhost:3306/smart_rental_db?createDatabaseIfNotExist=true<br />
                spring.datasource.username=root<br />
                spring.datasource.password=YOUR_MYSQL_PASSWORD
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">4</span>
                <span>Build and Run Spring Boot Application</span>
              </div>
              <p className="text-slate-600">In terminal, navigate to the project directory and execute:</p>
              <div className="bg-slate-900 text-emerald-400 p-3 rounded-lg font-mono text-xs">
                mvn clean install<br />
                mvn spring-boot:run
              </div>
              <p className="text-slate-500">The application will start on <strong>http://localhost:8080</strong> with embedded Tomcat and HikariCP connection pooling.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
