import React, { useState } from "react";
import Button from "../../../atoms/Button";
import Input from "../../../atoms/Input";
import { Search, X } from "lucide-react";

interface ToolSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedTools: string[]) => void;
  onBack: () => void;
  selectedTools: string[];
  onToggleTool: (tool: string) => void;
  title: string;
  maxSelections?: number;
}

// Business/Creative Tools organized by category
const BUSINESS_CREATIVE_TOOLS = {
  "Website Creation Tools": [
    "ferretOne",
    "STUDIO",
    "Peraichi",
    "JIMDO",
    "Strikingly",
    "Joomla!",
    "Wix",
    "Unbounce",
    "Webflow",
    "Movabletype",
    "WordPress",
    "Bubble",
    "Adalo",
  ],
  "Office Tools": [
    "Access",
    "Google Spreadsheet",
    "Keynote",
    "PowerPoint",
    "Excel",
    "Google Slides",
    "Numbers",
    "Word",
    "Google Sites",
    "Google Docs",
    "Pages",
    "Ichitaro",
  ],
  "EC System": [
    "Shopify",
    "WooCommerce",
    "Magento",
    "BigCommerce",
    "Squarespace Commerce",
    "PrestaShop",
  ],
  "ERP & Accounting Software": [
    "SAP",
    "Oracle ERP",
    "Microsoft Dynamics",
    "NetSuite",
    "QuickBooks",
    "Xero",
    "FreshBooks",
  ],
  "Marketing & Analytics Tools": [
    "Google Analytics",
    "Adobe Analytics",
    "Mixpanel",
    "Hotjar",
    "SEMrush",
    "Ahrefs",
    "Google Ads",
    "Facebook Ads",
  ],
  "CRM & MA Tools": [
    "Salesforce",
    "HubSpot",
    "Pipedrive",
    "Zoho CRM",
    "Mailchimp",
    "ConvertKit",
    "ActiveCampaign",
  ],
  iPaaS: ["Zapier", "Integromat", "MuleSoft", "Boomi", "Workato", "Tray.io"],
  "BI Tools": ["Tableau", "Power BI", "Looker", "QlikView", "Domo", "Metabase"],
  "Project Management Tools": [
    "Asana",
    "Trello",
    "Jira",
    "Monday.com",
    "Basecamp",
    "Notion",
    "ClickUp",
  ],
  "AI Tools": [
    "ChatGPT",
    "Claude",
    "Midjourney",
    "DALL-E",
    "Stable Diffusion",
    "Jasper",
    "Copy.ai",
  ],
  "Image Editing Tools": [
    "Photoshop",
    "GIMP",
    "Canva",
    "Figma",
    "Sketch",
    "Affinity Photo",
    "Pixlr",
  ],
  "Video Editing Tools": [
    "Premiere Pro",
    "Final Cut Pro",
    "DaVinci Resolve",
    "After Effects",
    "Camtasia",
    "OpenShot",
    "iMovie",
  ],
  "Design Tools": [
    "Adobe XD",
    "InVision",
    "Marvel",
    "Principle",
    "Framer",
    "Webflow Designer",
  ],
  "Paint Tools": [
    "Procreate",
    "Krita",
    "Paint Tool SAI",
    "Clip Studio Paint",
    "ArtRage",
    "Rebelle",
  ],
  "Animation Tools": [
    "Blender",
    "Maya",
    "Cinema 4D",
    "Houdini",
    "Toon Boom",
    "Adobe Animate",
    "OpenToonz",
  ],
  "3D Tools": [
    "3ds Max",
    "SketchUp",
    "Rhino",
    "Fusion 360",
    "TinkerCAD",
    "ZBrush",
  ],
  "Music & Audio Tools": [
    "Pro Tools",
    "Logic Pro",
    "Ableton Live",
    "FL Studio",
    "Audacity",
    "GarageBand",
    "Reaper",
  ],
  CAD: ["AutoCAD", "SolidWorks", "Inventor", "Revit", "CATIA", "FreeCAD"],
  "Live Streaming Tools": [
    "OBS Studio",
    "Streamlabs",
    "XSplit",
    "Wirecast",
    "vMix",
    "Restream",
  ],
  "Tracking Tools": [
    "Google Tag Manager",
    "Facebook Pixel",
    "Hotjar",
    "Crazy Egg",
    "FullStory",
    "Mixpanel",
  ],
};

const ToolSelectionModal: React.FC<ToolSelectionModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  onBack,
  selectedTools,
  onToggleTool,
  title,
  maxSelections,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  if (!isOpen) return null;

  const filteredTools = Object.entries(BUSINESS_CREATIVE_TOOLS).map(
    ([category, tools]) => {
      const filtered = tools.filter((tool) =>
        tool.toLowerCase().includes(searchTerm.toLowerCase())
      );
      return { category, tools: filtered };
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
              placeholder="Search tools..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="max-h-[50vh] overflow-y-auto">
            {filteredTools.map(({ category, tools }) => {
              if (tools.length === 0) return null;

              return (
                <div key={category} className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">
                    {category}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {tools.map((tool) => (
                      <label
                        key={tool}
                        className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedTools.includes(tool)}
                          onChange={() => onToggleTool(tool)}
                          disabled={
                            maxSelections &&
                            selectedTools.length >= maxSelections &&
                            !selectedTools.includes(tool)
                          }
                        />
                        <span className="text-sm text-gray-800">{tool}</span>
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
          <Button size="sm" onClick={() => onConfirm(selectedTools)}>
            次へ
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ToolSelectionModal;
