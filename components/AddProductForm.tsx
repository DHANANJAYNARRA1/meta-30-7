import React, { useState } from 'react';
import { X, Upload, Check, FileText, Package, Presentation } from 'lucide-react';
import axios from 'axios';

interface AddProductFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface PitchDeckField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'url' | 'select';
  required: boolean;
  options?: string[];
  placeholder?: string;
}

const pitchDeckFields: PitchDeckField[] = [
  { name: 'startupName', label: 'Startup Name', type: 'text', required: true },
  { name: 'tagline', label: 'Tagline', type: 'text', required: true },
  { name: 'contactInfo', label: 'Contact Information', type: 'textarea', required: true },
  { name: 'problem', label: 'Problem Statement', type: 'textarea', required: true, placeholder: 'What pain point or gap in the market are you solving? Why is this a real, urgent problem?' },
  { name: 'solution', label: 'Solution/Product', type: 'textarea', required: true, placeholder: 'Your product or service and how it solves the problem better than existing options' },
  { name: 'marketOpportunity', label: 'Market Opportunity', type: 'textarea', required: true, placeholder: 'Market size (TAM, SAM, SOM), target customers & demand potential' },
  { name: 'businessModel', label: 'Business Model', type: 'textarea', required: true, placeholder: 'How you make money (pricing, subscriptions, commissions, etc.)' },
  { name: 'traction', label: 'Traction', type: 'textarea', required: false, placeholder: 'Users, revenue, partnerships, pilots, testimonials, key milestones achieved' },
  { name: 'competitiveLandscape', label: 'Competitive Landscape', type: 'textarea', required: true, placeholder: 'Who are your competitors? Why are you different (your USP/moat)?' },
  { name: 'goToMarketStrategy', label: 'Go-to-Market Strategy', type: 'textarea', required: true, placeholder: 'How you will acquire customers (sales, marketing, partnerships, channels)' },
  { name: 'financials', label: 'Financials & Projections', type: 'textarea', required: true, placeholder: '3–5 year revenue forecast, key unit economics (CAC, LTV, margins)' },
  { name: 'team', label: 'Team', type: 'textarea', required: true, placeholder: 'Founders & key members (with short bios), why this team can win' },
  { name: 'fundingAsk', label: 'Funding Ask (Mandatory for investors)', type: 'textarea', required: true, placeholder: 'How much funding you are raising and what you will use it for' },
  { name: 'vision', label: 'Vision/Mission Statement', type: 'textarea', required: true },
  { name: 'roundType', label: 'Round Type', type: 'select', required: true, options: ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Bridge', 'Other'] }
];

const AddProductForm: React.FC<AddProductFormProps> = ({ onSuccess, onCancel }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [activeTab, setActiveTab] = useState<'product' | 'pitch'>('product');
  const [formData, setFormData] = useState({
    // Basic product fields
    name: '',
    category: '',
    description: '',
    price: '',
    features: [''],
    imageUrl: '',
    pitchDeckUrl: '',
    // Pitch deck fields
    startupName: '',
    tagline: '',
    contactInfo: '',
    problem: '',
    solution: '',
    marketOpportunity: '',
    businessModel: '',
    traction: '',
    competitiveLandscape: '',
    goToMarketStrategy: '',
    financials: '',
    team: '',
    fundingAsk: '',
    vision: '',
    roundType: ''
  });

  const [documents, setDocuments] = useState<{[key: string]: File | null}>({});
  const [documentPreviews, setDocumentPreviews] = useState<{[key: string]: string}>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    const updatedFeatures = [...formData.features];
    updatedFeatures[index] = value;
    setFormData(prev => ({
      ...prev,
      features: updatedFeatures
    }));
  };

  const addFeature = () => {
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, '']
    }));
  };

  const removeFeature = (index: number) => {
    if (formData.features.length > 1) {
      const updatedFeatures = formData.features.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        features: updatedFeatures
      }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocumentChange = (fieldName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setDocuments(prev => ({
        ...prev,
        [fieldName]: file
      }));
      
      setDocumentPreviews(prev => ({
        ...prev,
        [fieldName]: file.name
      }));
    }
  };

  const removeDocument = (fieldName: string) => {
    setDocuments(prev => {
      const newDocs = { ...prev };
      delete newDocs[fieldName];
      return newDocs;
    });
    setDocumentPreviews(prev => {
      const newPreviews = { ...prev };
      delete newPreviews[fieldName];
      return newPreviews;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) {
        throw new Error('You must be logged in to add a product');
      }

      const { token } = JSON.parse(userInfo);

      // Upload image if provided
      let imageUrl = '';
      if (imageFile) {
        const imageFormData = new FormData();
        imageFormData.append('image', imageFile);

        const imageResponse = await axios.post('/api/media/upload/image', imageFormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`
          }
        });

        imageUrl = imageResponse.data.url || imageResponse.data.imageUrl || imageResponse.data.path;
      }

      // Upload logo if provided
      let logoUrl = '';
      if (logoFile) {
        const logoFormData = new FormData();
        logoFormData.append('image', logoFile);

        const logoResponse = await axios.post('/api/media/upload/image', logoFormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`
          }
        });

        logoUrl = logoResponse.data.url || logoResponse.data.imageUrl || logoResponse.data.path;
      }

      // Upload documents
      const documentUrls: {[key: string]: string} = {};
      for (const [fieldName, file] of Object.entries(documents)) {
        if (file) {
          const docFormData = new FormData();
          docFormData.append('document', file);

          const docResponse = await axios.post('/api/media/upload/document', docFormData, {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${token}`
            }
          });

          documentUrls[fieldName] = docResponse.data.url || docResponse.data.documentUrl || docResponse.data.path;
        }
      }

      // Create product data
      const productData = {
        name: formData.name || formData.startupName,
        category: formData.category,
        description: formData.description || formData.problem,
        imageUrl: imageUrl || formData.imageUrl,
        logoUrl,
        features: formData.features.filter(f => f.trim() !== ''),
        price: formData.price || 'Contact for pricing',
        pitchDeckUrl: formData.pitchDeckUrl,
        pitchDeck: {
          startupName: formData.startupName,
          tagline: formData.tagline,
          contactInfo: formData.contactInfo,
          problem: formData.problem,
          solution: formData.solution,
          marketOpportunity: formData.marketOpportunity,
          businessModel: formData.businessModel,
          traction: formData.traction,
          competitiveLandscape: formData.competitiveLandscape,
          goToMarketStrategy: formData.goToMarketStrategy,
          financials: formData.financials,
          team: formData.team,
          fundingAsk: formData.fundingAsk,
          vision: formData.vision,
          roundType: formData.roundType,
          documents: documentUrls
        }
      };

      await axios.post('/api/products', productData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
      }, 1500);
    } catch (err: any) {
      console.error('Error adding product:', err);
      setError(err.response?.data?.message || err.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
        <div className="text-center py-8">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <Check className="h-6 w-6 text-green-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Product Added Successfully!</h2>
          <p className="text-gray-600 mb-6">Your product has been added and is now visible to investors.</p>
          <button
            onClick={onSuccess}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Add New Product</h2>
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        )}
      </div>

      {error && (
        <div className="mb-6 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
          <p>{error}</p>
        </div>
      )}

      {/* Step Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
              currentStep === 1 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
            }`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep === 1 ? 'bg-blue-600 text-white' : 'bg-gray-400 text-white'
              }`}>1</span>
              <span>Product Details</span>
            </div>
            <div className="w-8 h-0.5 bg-gray-300"></div>
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
              currentStep === 2 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
            }`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep === 2 ? 'bg-blue-600 text-white' : 'bg-gray-400 text-white'
              }`}>2</span>
              <span>Pitch Deck</span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {currentStep === 1 && (
          <>
            {/* Basic Product Information */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a category</option>
                    <option value="Agritech">Agritech</option>
                    <option value="Healthtech">Healthtech</option>
                    <option value="Fintech">Fintech</option>
                    <option value="Greentech">Greentech</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Medtech">Medtech</option>
                    <option value="Edutech">Edutech</option>
                    <option value="Software">Software</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                  Price / Pricing Model
                </label>
                <input
                  type="text"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. $99/month, Contact for pricing, etc."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="pitchDeckUrl" className="block text-sm font-medium text-gray-700 mb-1">
                  Pitch Deck URL (optional)
                </label>
                <input
                  type="url"
                  id="pitchDeckUrl"
                  name="pitchDeckUrl"
                  value={formData.pitchDeckUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Features */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">Key Features</label>
                  <button
                    type="button"
                    onClick={addFeature}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    + Add Feature
                  </button>
                </div>
                
                {formData.features.map((feature, index) => (
                  <div key={index} className="flex items-center mb-2">
                    <input
                      type="text"
                      value={feature}
                      onChange={(e) => handleFeatureChange(index, e.target.value)}
                      placeholder={`Feature ${index + 1}`}
                      className="flex-grow px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeFeature(index)}
                      className="ml-2 text-gray-500 hover:text-red-500"
                      disabled={formData.features.length <= 1}
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Product Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Image
                </label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Main Product Image */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Main Product Image</label>
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                        {imagePreview ? (
                          <div className="relative w-full h-full">
                            <img
                              src={imagePreview}
                              alt="Product preview"
                              className="absolute inset-0 w-full h-full object-contain p-2"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setImageFile(null);
                                setImagePreview('');
                              }}
                              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-2 text-gray-400" />
                            <p className="text-sm text-gray-500">Product Image</p>
                          </div>
                        )}
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleImageChange}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Logo Display */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Logo Preview</label>
                    <div className="w-full h-48 border-2 border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="max-w-full max-h-full object-contain p-2"
                        />
                      ) : (
                        <div className="text-center text-gray-400">
                          <Package className="w-12 h-12 mx-auto mb-2" />
                          <p className="text-sm">Logo will appear here</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {currentStep === 2 && (
          <>
            {/* Logo Upload */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Startup Logo</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Logo Upload */}
                <div>
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                      {logoPreview ? (
                        <div className="relative w-full h-full">
                          <img
                            src={logoPreview}
                            alt="Logo preview"
                            className="absolute inset-0 w-full h-full object-contain p-2"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setLogoFile(null);
                              setLogoPreview('');
                            }}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-gray-400" />
                          <p className="text-sm text-gray-500">Upload Logo</p>
                        </div>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleLogoChange}
                      />
                    </label>
                  </div>
                </div>

                {/* Previous Product Image Display */}
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Product Image Preview</label>
                  <div className="w-full h-32 border-2 border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Product preview"
                        className="max-w-full max-h-full object-contain p-2"
                      />
                    ) : (
                      <div className="text-center text-gray-400">
                        <Package className="w-8 h-8 mx-auto mb-1" />
                        <p className="text-xs">Product image will appear here</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Pitch Deck Fields */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Pitch Deck Information</h3>
              <div className="space-y-6">
                {pitchDeckFields.map((field) => (
                  <div key={field.name} className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                    <div className="lg:col-span-2">
                      <label htmlFor={field.name} className="block text-sm font-medium text-gray-700 mb-1">
                        {field.label} {field.required && '*'}
                      </label>
                      {field.type === 'textarea' ? (
                        <textarea
                          id={field.name}
                          name={field.name}
                          value={formData[field.name as keyof typeof formData]}
                          onChange={handleChange}
                          required={field.required}
                          rows={4}
                          placeholder={field.placeholder}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : field.type === 'select' ? (
                        <select
                          id={field.name}
                          name={field.name}
                          value={formData[field.name as keyof typeof formData]}
                          onChange={handleChange}
                          required={field.required}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select {field.label}</option>
                          {field.options?.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type}
                          id={field.name}
                          name={field.name}
                          value={formData[field.name as keyof typeof formData]}
                          onChange={handleChange}
                          required={field.required}
                          placeholder={field.placeholder}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      )}
                    </div>
                    
                    {/* Document Upload */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Upload Document
                      </label>
                      {documentPreviews[field.name] ? (
                        <div className="flex items-center space-x-2 p-2 border border-gray-300 rounded-md bg-gray-50">
                          <FileText className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700 truncate flex-1">
                            {documentPreviews[field.name]}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeDocument(field.name)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <label className="flex items-center justify-center w-full h-10 border-2 border-gray-300 border-dashed rounded-md cursor-pointer bg-gray-50 hover:bg-gray-100">
                          <div className="flex items-center space-x-2">
                            <Upload className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-500">Upload</span>
                          </div>
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                            onChange={(e) => handleDocumentChange(field.name, e)}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="flex justify-between space-x-4 pt-6 border-t">
          <div className="flex space-x-4">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                Cancel
              </button>
            )}
            {currentStep === 2 && (
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                Previous
              </button>
            )}
          </div>
          <div className="flex space-x-4">
            {currentStep === 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                disabled={loading}
              >
                Next: Pitch Deck
              </button>
            ) : (
              <button
                type="submit"
                className={`px-6 py-2 rounded-md text-white transition-colors ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                disabled={loading}
              >
                {loading ? 'Adding Product...' : 'Add Product'}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddProductForm;