import { Link } from "react-router";
import { ArrowLeft, Check, AlertCircle, X } from "lucide-react";

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold mb-2">Design System</h1>
          <p className="text-muted-foreground">VehicleAI Pro - Component Library & Style Guide</p>
        </div>

        <div className="space-y-12">
          {/* Color Palette */}
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
            <h2 className="text-2xl font-semibold mb-6">Color Palette</h2>
            <div className="grid grid-cols-5 gap-4">
              <div>
                <div className="h-24 bg-[#1E3A8A] rounded-xl shadow-md"></div>
                <p className="mt-2 font-medium">Primary</p>
                <p className="text-sm text-muted-foreground">#1E3A8A</p>
              </div>
              <div>
                <div className="h-24 bg-[#06B6D4] rounded-xl shadow-md"></div>
                <p className="mt-2 font-medium">Secondary</p>
                <p className="text-sm text-muted-foreground">#06B6D4</p>
              </div>
              <div>
                <div className="h-24 bg-[#F5F7FA] rounded-xl shadow-md border border-border"></div>
                <p className="mt-2 font-medium">Background</p>
                <p className="text-sm text-muted-foreground">#F5F7FA</p>
              </div>
              <div>
                <div className="h-24 bg-[#10b981] rounded-xl shadow-md"></div>
                <p className="mt-2 font-medium">Success</p>
                <p className="text-sm text-muted-foreground">#10b981</p>
              </div>
              <div>
                <div className="h-24 bg-[#dc2626] rounded-xl shadow-md"></div>
                <p className="mt-2 font-medium">Destructive</p>
                <p className="text-sm text-muted-foreground">#dc2626</p>
              </div>
            </div>
          </section>

          {/* Typography */}
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
            <h2 className="text-2xl font-semibold mb-6">Typography</h2>
            <div className="space-y-4">
              <div>
                <h1 className="mb-1">Heading 1 - Inter 24px Medium</h1>
                <p className="text-sm text-muted-foreground">Used for page titles</p>
              </div>
              <div>
                <h2 className="mb-1">Heading 2 - Inter 20px Medium</h2>
                <p className="text-sm text-muted-foreground">Used for section titles</p>
              </div>
              <div>
                <h3 className="mb-1">Heading 3 - Inter 18px Medium</h3>
                <p className="text-sm text-muted-foreground">Used for card titles</p>
              </div>
              <div>
                <p className="mb-1">Body Text - Inter 16px Regular</p>
                <p className="text-sm text-muted-foreground">Used for general content</p>
              </div>
              <div>
                <p className="text-sm mb-1">Small Text - Inter 14px Regular</p>
                <p className="text-sm text-muted-foreground">Used for captions and labels</p>
              </div>
            </div>
          </section>

          {/* Buttons */}
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
            <h2 className="text-2xl font-semibold mb-6">Buttons</h2>
            <div className="flex flex-wrap gap-4">
              <button className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors shadow-md">
                Primary Button
              </button>
              <button className="px-6 py-3 bg-secondary text-white rounded-xl font-medium hover:bg-secondary/90 transition-colors shadow-md">
                Secondary Button
              </button>
              <button className="px-6 py-3 bg-transparent border-2 border-primary text-primary rounded-xl font-medium hover:bg-primary/5 transition-colors">
                Outline Button
              </button>
              <button className="px-6 py-3 bg-destructive text-white rounded-xl font-medium hover:bg-destructive/90 transition-colors shadow-md">
                Danger Button
              </button>
              <button className="px-6 py-3 bg-muted text-foreground rounded-xl font-medium hover:bg-muted/80 transition-colors" disabled>
                Disabled Button
              </button>
            </div>
          </section>

          {/* Form Elements */}
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
            <h2 className="text-2xl font-semibold mb-6">Form Elements</h2>
            <div className="space-y-6 max-w-2xl">
              <div>
                <label className="block mb-2">Text Input</label>
                <input
                  type="text"
                  placeholder="Enter vehicle model"
                  className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block mb-2">Dropdown</label>
                <select className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Select Brand</option>
                  <option>Toyota</option>
                  <option>Honda</option>
                  <option>Nissan</option>
                </select>
              </div>

              <div>
                <label className="block mb-2">Textarea</label>
                <textarea
                  placeholder="Additional notes..."
                  rows={4}
                  className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                ></textarea>
              </div>
            </div>
          </section>

          {/* Status Badges */}
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
            <h2 className="text-2xl font-semibold mb-6">Status Badges</h2>
            <div className="flex flex-wrap gap-4">
              <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-100 text-green-700 rounded-lg font-medium">
                <Check className="w-4 h-4" />
                Success
              </span>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg font-medium">
                <AlertCircle className="w-4 h-4" />
                Warning
              </span>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-100 text-red-700 rounded-lg font-medium">
                <X className="w-4 h-4" />
                Error
              </span>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium">
                <AlertCircle className="w-4 h-4" />
                Info
              </span>
            </div>
          </section>

          {/* Cards */}
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
            <h2 className="text-2xl font-semibold mb-6">Cards</h2>
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-white border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="font-semibold mb-2">Standard Card</h3>
                <p className="text-sm text-muted-foreground">Basic card component with border and shadow</p>
              </div>
              
              <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-6 shadow-md text-white">
                <h3 className="font-semibold mb-2">Primary Card</h3>
                <p className="text-sm text-white/90">Highlighted card with gradient background</p>
              </div>
              
              <div className="bg-gradient-to-br from-secondary to-secondary/80 rounded-2xl p-6 shadow-md text-white">
                <h3 className="font-semibold mb-2">Accent Card</h3>
                <p className="text-sm text-white/90">Card with secondary color gradient</p>
              </div>
            </div>
          </section>

          {/* Table */}
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
            <h2 className="text-2xl font-semibold mb-6">Table Design</h2>
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">Vehicle</th>
                    <th className="px-6 py-4 text-left font-semibold">Year</th>
                    <th className="px-6 py-4 text-left font-semibold">Price</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">Toyota Corolla</td>
                    <td className="px-6 py-4">2020</td>
                    <td className="px-6 py-4">Rs. 5,850,000</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
                        <Check className="w-3 h-3" />
                        Approved
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">Honda Civic</td>
                    <td className="px-6 py-4">2019</td>
                    <td className="px-6 py-4">Rs. 6,250,000</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium">
                        <AlertCircle className="w-3 h-3" />
                        Pending
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Icons */}
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
            <h2 className="text-2xl font-semibold mb-6">Icons</h2>
            <p className="text-muted-foreground mb-4">Using Lucide React - Modern outline style icons</p>
            <div className="flex gap-8">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-2">
                  <Check className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm">Check</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center mb-2">
                  <AlertCircle className="w-6 h-6 text-secondary" />
                </div>
                <p className="text-sm">Alert</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center mb-2">
                  <X className="w-6 h-6 text-destructive" />
                </div>
                <p className="text-sm">Close</p>
              </div>
            </div>
          </section>

          {/* Navigation */}
          <div className="flex justify-center">
            <Link
              to="/login"
              className="px-8 py-4 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors shadow-md"
            >
              Continue to Application
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
