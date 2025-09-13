const { useState, useCallback, useEffect } = React;

// Authentication hook
const useAuth = () => {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const response = await fetch('/api/me', { credentials: 'include' });
      const data = await response.json();
      setMe(data.authenticated ? data.user : null);
    } catch (error) {
      console.error('Auth check failed:', error);
      setMe(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = () => {
    window.location.href = '/api/login';
  };

  const logout = async () => {
    try {
      await fetch('/api/logout', { method: 'GET', credentials: 'include' });
      setMe(null);
      window.location.reload();
    } catch (error) {
      console.error('Logout failed:', error);
      window.location.href = '/api/logout';
    }
  };

  return { me, loading, login, logout };
};

// Floating authentication badge
const UserBadge = ({ me, loading, onLogin, onLogout }) => {
  if (loading) {
    return (
      <div className="fixed top-3 right-3 z-50 bg-gray-800/90 border border-gray-700 rounded-full px-3 py-1">
        <span className="text-xs text-gray-400">Loading...</span>
      </div>
    );
  }
  
  if (me) {
    return (
      <div className="fixed top-3 right-3 z-50 flex items-center gap-2 bg-gray-800/90 border border-gray-700 rounded-full px-3 py-1">
        {me.profileImageUrl && (
          <img src={me.profileImageUrl} alt="Profile" className="w-6 h-6 rounded-full" />
        )}
        <span className="text-sm text-white truncate max-w-24">
          {me.firstName || me.email?.split('@')[0] || 'User'}
        </span>
        <button 
          onClick={onLogout}
          className="px-2 py-1 bg-red-600 hover:bg-red-500 rounded text-xs"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <button 
      onClick={onLogin}
      className="fixed top-3 right-3 z-50 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-full text-sm font-medium shadow-lg"
    >
      Login with Replit
    </button>
  );
};

const Modal = ({ isOpen, title, message, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 w-full max-w-sm">
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-gray-300">{message}</p>
        <button onClick={onClose} className="mt-6 w-full py-2 rounded bg-blue-600 hover:bg-blue-500 font-bold">OK</button>
      </div>
    </div>
  );
};

const SettingsModal = ({ open, onClose, provider, setProvider, userApiKey, setUserApiKey, clearKey }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 w-full max-w-md rounded-xl border border-gray-700 p-6">
        <h3 className="text-xl font-bold mb-4">API Settings</h3>
        <label className="block text-sm text-gray-300 mb-1">Provider</label>
        <select className="w-full mb-4 p-2 bg-gray-900 border border-gray-600 rounded"
          value={provider} onChange={(e)=>setProvider(e.target.value)}>
          <option value="openai">OpenAI</option>
          <option value="gemini">Gemini</option>
        </select>

        <label className="block text-sm text-gray-300 mb-1">Your API Key</label>
        <input type="password" className="w-full p-2 bg-gray-900 border border-gray-600 rounded"
          placeholder={provider === 'openai' ? 'sk-...' : 'AIza...'}
          value={userApiKey} onChange={(e)=>setUserApiKey(e.target.value)} />

        <div className="flex items-center justify-between mt-4">
          <button onClick={clearKey} className="px-3 py-2 bg-gray-700 rounded text-sm">Clear</button>
          <div className="space-x-2">
            <button onClick={onClose} className="px-3 py-2 bg-gray-700 rounded">Cancel</button>
            <button onClick={()=>{ localStorage.setItem('provider', provider); localStorage.setItem('userApiKey', userApiKey); onClose(); }} className="px-3 py-2 bg-blue-600 rounded font-bold">Save</button>
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-3">
          Leave blank to use the server's environment key. Your key is kept in this browser (localStorage) and sent only to your local server for this app.
        </p>
      </div>
    </div>
  );
};

const ControlsPanel = (props) => {
  const {
    theme, setTheme, subject, setSubject, elements, setElements,
    easterEggs, setEasterEggs, onGenerate, isLoading,
    imageUrlInput, setImageUrlInput, onImageFileChange, originalImageUrl,
    openSettings
  } = props;

  const placeholders = {
    City: "e.g., Golden, Colorado", Band: "e.g., The Grateful Dead",
    Upload: "Paste image URL or describe image content", Custom: "e.g., Cosmic Ocean Monsters"
  };

  return (
    <aside className="w-full md:w-[400px] bg-gray-800 p-6 border-r border-gray-700 overflow-y-auto flex flex-col space-y-6 flex-shrink-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white border-b border-gray-600 pb-3">Design Your Deck</h2>
        <div className="flex gap-2">
          <button onClick={() => window.location.href = '/api/login'} className="px-3 py-1 rounded bg-green-600 hover:bg-green-500 text-sm">Login</button>
          <button onClick={openSettings} className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-sm">Settings</button>
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-lg font-semibold text-gray-300">1. Theme & Subject</label>
        <div className="grid grid-cols-2 gap-2">
          {['City', 'Band', 'Upload', 'Custom'].map(t => (
            <label key={t} className={`p-3 text-center rounded-lg cursor-pointer transition-all duration-200 ${props.theme === t ? 'bg-blue-600 text-white font-bold ring-2 ring-blue-400' : 'bg-gray-700 hover:bg-gray-600'}`}>
              <input type="radio" name="theme" value={t} checked={props.theme === t} onChange={(e)=>props.setTheme(e.target.value)} className="hidden" />
              {t}
            </label>
          ))}
        </div>
        {props.theme === 'Upload' ? (
          <div className="space-y-2">
            <input type="text" value={imageUrlInput} onChange={(e)=>setImageUrlInput(e.target.value)} placeholder="Paste image URL here" className="w-full p-2 bg-gray-900 border border-gray-600 rounded" />
            <div className="text-center text-gray-400">OR</div>
            <label className="w-full flex items-center justify-center p-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg cursor-pointer">
              <span className="mr-2">Upload Image File</span>
              <input type="file" accept="image/*" onChange={onImageFileChange} className="hidden" />
            </label>
            {originalImageUrl && <p className="text-sm text-green-400 mt-2">Image loaded successfully!</p>}
            {subject && !originalImageUrl && <p className="text-sm text-gray-400 mt-2">Using description: "{subject}"</p>}
          </div>
        ) : (
          <input type="text" value={subject} onChange={(e)=>setSubject(e.target.value)} placeholder={placeholders[props.theme]} className="w-full p-2 bg-gray-900 border border-gray-600 rounded" />
        )}
      </div>

      {props.theme !== 'Upload' && (
        <>
          <div className="space-y-3">
            <label className="block text-lg font-semibold text-gray-300">2. Key Elements</label>
            <textarea value={elements} onChange={(e)=>setElements(e.target.value)} className="w-full p-2 bg-gray-900 border border-gray-600 rounded h-24 resize-none" />
          </div>
          <div className="space-y-3">
            <label className="block text-lg font-semibold text-gray-300">3. Easter Eggs <span className="text-sm text-gray-400">(Subtle Details)</span></label>
            <textarea value={easterEggs} onChange={(e)=>setEasterEggs(e.target.value)} className="w-full p-2 bg-gray-900 border border-gray-600 rounded h-24 resize-none" />
          </div>
        </>
      )}

      <div className="pt-4 mt-auto">
        <button onClick={onGenerate} disabled={isLoading} className="w-full p-3 rounded bg-blue-600 hover:bg-blue-500 font-bold disabled:bg-gray-500">{isLoading ? 'Generating...' : 'Generate Deck'}</button>
      </div>
    </aside>
  );
};

const DeckDisplay = ({ src, alt, onDownload }) => (
  <div className="w-full h-full flex flex-col items-center justify-center">
    <svg width="0" height="0"><defs><clipPath id="skateboard-mask" clipPathUnits="objectBoundingBox"><path d="M0.5,0 C0.15,0,0,0.05,0,0.15 V0.85 C0,0.95,0.15,1,0.5,1 S1,0.95,1,0.85 V0.15 C1,0.05,0.85,0,0.5,0 Z"></path></clipPath></defs></svg>
    <div className="h-full w-full" style={{ clipPath: 'url(#skateboard-mask)' }}>
      <img src={src} alt={alt} className="w-full h-full object-cover shadow-2xl" />
    </div>
    <div className="flex items-center gap-4 mt-4 p-2 bg-gray-700 rounded-lg">
      <button onClick={()=>onDownload('png')} className="bg-green-600 hover:bg-green-500 py-2 px-4 rounded text-white font-bold">Download PNG</button>
      <button disabled className="bg-indigo-600/50 py-2 px-4 rounded text-white font-bold" title="Coming Soon!">SVG (Pro)</button>
    </div>
  </div>
);

const DisplayArea = ({ isLoading, imageUrl, originalImageUrl, subject, error, onGenerateVariation, onDownload }) => {
  const renderContent = () => {
    if (isLoading) return (<div className="text-center"><div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div><p className="mt-4 text-gray-400">Working...</p></div>);
    if (error) return (<div className="text-center text-red-400 p-4 bg-red-900/20 rounded-lg max-w-md"><h3 className="text-xl font-bold">Generation Failed</h3><p className="text-sm">{error}</p></div>);
    if (imageUrl) {
      return (
        <div className="flex flex-col md:flex-row gap-4 h-full w-full justify-center items-center">
          {originalImageUrl && (<div className="flex flex-col items-center h-full w-1/2"><h4 className="text-lg font-semibold text-gray-300 mb-2">Original Image</h4><img src={originalImageUrl} alt="Original" className="object-contain h-full w-full rounded-lg shadow-xl" /></div>)}
          <div className="flex flex-col items-center h-full w-1/2">
            <h4 className="text-lg font-semibold text-gray-300 mb-2">Styled Deck</h4>
            <DeckDisplay src={imageUrl} alt={`Generated skateboard deck for ${subject}`} onDownload={onDownload} />
          </div>
        </div>
      );
    }
    return (<div className="text-center text-gray-500"><h3 className="text-2xl font-bold">DeckCraft AI</h3><p>Your generated design will appear here.</p></div>);
  };
  return (
    <main className="flex-grow p-4 md:p-8 bg-gray-900 flex flex-col items-center justify-center">
      <div className="flex-grow w-full flex items-center justify-center overflow-hidden py-4">
        {(originalImageUrl && imageUrl) ? (
          <div className="flex flex-col md:flex-row gap-4 h-full w-full justify-center items-center">{renderContent()}</div>
        ) : (
          <div className="h-[95%] w-auto" style={{aspectRatio: '8.25 / 32'}}>{renderContent()}</div>
        )}
      </div>
      <div className="flex-shrink-0 mt-4">
        {imageUrl && !isLoading && (
          <div className="flex flex-wrap justify-center gap-4">
            <button onClick={onGenerateVariation} className="bg-gray-600 hover:bg-gray-500 py-2 px-4 rounded text-white font-bold">New Variation</button>
            <button disabled className="bg-purple-600/50 py-2 px-4 rounded text-white font-bold cursor-not-allowed">Refine (Coming Soon)</button>
          </div>
        )}
      </div>
    </main>
  );
};

function App(){
  const [theme, setTheme] = useState('City');
  const [subject, setSubject] = useState('');
  const [elements, setElements] = useState('');
  const [easterEggs, setEasterEggs] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState(null);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '' });
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadedImageData, setUploadedImageData] = useState(null);
  const [uploadedImageMimeType, setUploadedImageMimeType] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [provider, setProvider] = useState(() => localStorage.getItem('provider') || 'openai');
  const [userApiKey, setUserApiKey] = useState(() => localStorage.getItem('userApiKey') || '');

  const showModal = (title, message) => setModal({ isOpen: true, title, message });
  const closeModal = () => setModal({ isOpen: false, title: '', message: '' });
  const clearKey = () => { setUserApiKey(''); localStorage.removeItem('userApiKey'); };

  const authHeaders = () => {
    const h = { 'Content-Type': 'application/json', 'x-provider': provider };
    if (userApiKey) h['x-user-api-key'] = userApiKey;
    return h;
  };

  const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve({ data: reader.result.split(',')[1], mimeType: file.type });
    reader.onerror = error => reject(error);
  });

  const onImageFileChange = useCallback(async (e) => {
    const file = e.target.files[0];
    if (file) {
      setOriginalImageUrl(URL.createObjectURL(file));
      try {
        const { data, mimeType } = await toBase64(file);
        setUploadedImageData(data);
        setUploadedImageMimeType(mimeType);
        setSubject('');
        setImageUrlInput('');
      } catch (err) {
        showModal('File Error', 'Could not read image file.');
        setUploadedImageData(null);
        setUploadedImageMimeType(null);
      }
    } else {
      setUploadedImageData(null);
      setUploadedImageMimeType(null);
      setOriginalImageUrl(null);
    }
  }, []);

  const getCityPromptTemplate = (subject, userElements, userEasterEggs) => {
    const lower = (subject||'').toLowerCase();
    const cityData = {
      'golden': {
        top: "Early morning sunrise over the Front Range",
        upperMiddle: "Golden 'Welcome Arch' over Washington Ave",
        lowerMiddle: "Clear Creek with kayakers",
        foreground: "Skater in front of Astor House",
        details: "Coors smokestack, tiny mountain goat",
        typography: "a weathered old-western font"
      }
    };
    let promptData = cityData[Object.keys(cityData).find(k => lower.includes(k))] || {};
    if (userElements) promptData.lowerMiddle = userElements;
    if (userEasterEggs) promptData.details = userEasterEggs;
    if (!promptData.top) return `A vibrant scene about ${subject}. ${userElements || ''}`;
    return `A single continuous, uncropped vertical skateboard deck illustration of ${subject}, flowing naturally top to bottom.
Top: ${promptData.top}.
Upper-Middle: ${promptData.upperMiddle}.
Lower-Middle: ${promptData.lowerMiddle}.
Foreground/Base: ${promptData.foreground}.
Details: ${promptData.details}.
Only text: "${subject}" at the bottom in ${promptData.typography}.`;
  };

  async function describeImage(imageBase64, mimeType, fallbackText) {
    const r = await fetch('/api/describe', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        imageBase64, mimeType,
        prompt: 'Describe this image in extreme detail...'
      })
    });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || 'Describe failed');
    return j.description || fallbackText;
  }

  async function generateImage(finalPrompt) {
    const r = await fetch('/api/generate', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ prompt: finalPrompt, size: '1024x1792', transparent: true })
    });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || 'Generate failed');
    return j.dataUrl;
  }

  const handleGenerate = useCallback(async () => {
    if (theme !== 'Upload' && !subject) { showModal('Input Required', 'Please define a subject for your design!'); return; }
    if (theme === 'Upload' && !imageUrlInput && !uploadedImageData && !subject) { showModal('Input Required', 'Provide image URL, upload a file, or describe the image.'); return; }

    setIsLoading(true); setImageUrl(null); setError(null);
    let detailedPrompt = ''; let imageDataToSend = null; let imageMimeTypeToSend = null; let currentSubjectName = subject;

    try {
      if (theme === 'City') {
        detailedPrompt = getCityPromptTemplate(subject, elements, easterEggs);
      } else if (theme === 'Upload') {
        if (imageUrlInput) {
          setOriginalImageUrl(imageUrlInput);
          const resp = await fetch(imageUrlInput);
          if (!resp.ok) throw new Error(`Failed to fetch URL image: ${resp.status}`);
          const blob = await resp.blob();
          if (!blob.type.startsWith('image/')) throw new Error('URL is not an image');
          const reader = new FileReader();
          const p = new Promise((resolve, reject) => { reader.onloadend = () => resolve(); reader.onerror = reject; });
          reader.readAsDataURL(blob); await p;
          imageDataToSend = reader.result.split(',')[1];
          imageMimeTypeToSend = blob.type;
          currentSubjectName = subject || "Uploaded Design";
        } else if (uploadedImageData && uploadedImageMimeType) {
          imageDataToSend = uploadedImageData; imageMimeTypeToSend = uploadedImageMimeType;
          setOriginalImageUrl(`data:${uploadedImageMimeType};base64,${uploadedImageData}`);
          currentSubjectName = subject || "Uploaded Design";
        } else {
          detailedPrompt = `A detailed image of: ${subject}. Elements: ${elements}. Easter eggs: ${easterEggs}.`;
          currentSubjectName = subject;
        }
      } else {
        detailedPrompt = `Create a cohesive scene for '${subject}' with elements: ${elements}. Easter eggs: ${easterEggs}. Strict Jimbo Phillips style. One continuous deck, no hardware, minimal text.`;
      }

      let imageDescription = detailedPrompt;
      if (imageDataToSend && imageMimeTypeToSend) {
        imageDescription = await describeImage(imageDataToSend, imageMimeTypeToSend, detailedPrompt);
      }

      const finalPrompt = `ICONIC JIMBO PHILLIPS STYLE ONLY: bold linework, vibrant high-contrast palette, no slime/monsters.
Subject (for deck): ${imageDescription}
Composition: one continuous vertical skateboard deck (tall/narrow), no collage, no hardware.
Text rules: only "${currentSubjectName || 'Deck Design'}" once at the very bottom. No other words.
No duplicate key elements. Transparent background deck shape preferred.`;

      const dataUrl = await generateImage(finalPrompt);
      setImageUrl(dataUrl);
    } catch (e) {
      setError(e.message || 'Generation failed.');
    } finally {
      setIsLoading(false);
    }
  }, [theme, subject, elements, easterEggs, imageUrlInput, uploadedImageData, uploadedImageMimeType, provider, userApiKey]);

  const handleGenerateVariation = useCallback(() => { handleGenerate(); }, [handleGenerate]);

  const handleDownload = useCallback((format) => {
    if (!imageUrl) return;
    if (format === 'svg') { showModal('Feature Not Available', 'Vectorization requires backend.'); return; }
    const img = new Image(); img.crossOrigin = 'anonymous'; img.src = imageUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      const path = new Path2D("M0.5,0 C0.15,0,0,0.05,0,0.15 V0.85 C0,0.95,0.15,1,0.5,1 S1,0.95,1,0.85 V0.15 C1,0.05,0.85,0,0.5,0 Z");
      ctx.save(); ctx.scale(canvas.width, canvas.height); ctx.clip(path); ctx.drawImage(img, 0, 0, 1, 1); ctx.restore();
      const link = document.createElement('a'); link.href = canvas.toDataURL('image/png');
      const fileName = (subject || 'deckcraft_design').replace(/ /g, '_'); link.download = `${fileName}_deck.png`;
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
    };
    img.onerror = () => showModal('Download Error', 'Could not download image.');
  }, [imageUrl, subject]);

  return (
    <div className="bg-gray-900 text-white font-sans flex flex-col md:flex-row h-screen">
      <ControlsPanel
        theme={theme} setTheme={setTheme} subject={subject} setSubject={setSubject}
        elements={elements} setElements={setElements} easterEggs={easterEggs} setEasterEggs={setEasterEggs}
        onGenerate={handleGenerate} isLoading={isLoading} imageUrlInput={imageUrlInput}
        setImageUrlInput={setImageUrlInput} onImageFileChange={onImageFileChange}
        originalImageUrl={originalImageUrl} openSettings={()=>setSettingsOpen(true)}
      />
      <DisplayArea
        isLoading={isLoading} imageUrl={imageUrl} originalImageUrl={originalImageUrl}
        subject={subject} error={error} onGenerateVariation={handleGenerateVariation}
        onDownload={handleDownload}
      />
      <SettingsModal
        open={settingsOpen}
        onClose={()=>setSettingsOpen(false)}
        provider={provider}
        setProvider={setProvider}
        userApiKey={userApiKey}
        setUserApiKey={setUserApiKey}
        clearKey={clearKey}
      />
      <Modal isOpen={modal.isOpen} title={modal.title} message={modal.message} onClose={closeModal} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App/>);
