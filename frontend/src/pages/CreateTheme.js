import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { createTheme, uploadImage, addThemeItem } from '../services/api';
import { toast } from 'react-toastify';
import './CreateTheme.css';

const CreateTheme = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Dados do tema
  const [themeName, setThemeName] = useState('');
  const [themeDescription, setThemeDescription] = useState('');
  const [markerType, setMarkerType] = useState('emoji'); // 'emoji' ou 'image'
  const [markerEmoji, setMarkerEmoji] = useState('⭐');
  const [markerImageFile, setMarkerImageFile] = useState(null);
  const [markerImageUrl, setMarkerImageUrl] = useState('');

  // Items do tema
  const [items, setItems] = useState([]);
  const [currentImageFile, setCurrentImageFile] = useState(null);
  const [currentImageSrc, setCurrentImageSrc] = useState('');
  const [currentImageName, setCurrentImageName] = useState('');

  // Crop
  const [crop, setCrop] = useState({ unit: '%', width: 80, aspect: 1 });
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);

  const [saving, setSaving] = useState(false);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setCurrentImageSrc(reader.result);
      setCurrentImageFile(file);
      setCurrentImageName(file.name.split('.')[0]);
    });
    reader.readAsDataURL(file);
  };

  const handleMarkerImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setMarkerImageFile(file);
    });
    reader.readAsDataURL(file);
  };

  const getCroppedImg = (image, crop) => {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width,
      crop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/jpeg', 0.95);
    });
  };

  const handleAddItem = async () => {
    if (!currentImageFile || !currentImageName.trim()) {
      toast.warning('Preencha todos os campos');
      return;
    }

    try {
      let blob = currentImageFile;

      // Se houver crop, aplicar
      if (completedCrop?.width && completedCrop?.height && imgRef.current) {
        blob = await getCroppedImg(imgRef.current, completedCrop);
      }

      // Criar preview local
      const previewUrl = URL.createObjectURL(blob);

      setItems([...items, {
        file: blob,
        name: currentImageName,
        preview: previewUrl
      }]);

      // Limpar campos
      setCurrentImageFile(null);
      setCurrentImageSrc('');
      setCurrentImageName('');
      setCompletedCrop(null);

      toast.success('Imagem adicionada!');
    } catch (error) {
      console.error('Erro ao adicionar imagem:', error);
      toast.error('Erro ao processar imagem');
    }
  };

  const handleRemoveItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
    toast.info('Imagem removida');
  };

  const handleCreateTheme = async () => {
    if (!themeName.trim()) {
      toast.warning('Digite o nome do tema');
      return;
    }

    if (items.length < 24) {
      toast.warning('Adicione pelo menos 24 imagens para preencher a cartela 5x5');
      return;
    }

    setSaving(true);

    try {
      // Upload da imagem marcadora (se for imagem)
      let markerImage = markerEmoji;

      if (markerType === 'image' && markerImageFile) {
        const formData = new FormData();
        formData.append('image', markerImageFile);
        const uploadRes = await uploadImage(formData);
        markerImage = `http://localhost:4000${uploadRes.data.imageUrl}`;
        setMarkerImageUrl(markerImage);
      }

      // Criar tema
      const themeResponse = await createTheme({
        name: themeName,
        description: themeDescription,
        marker_image: markerImage
      });

      const themeId = themeResponse.data.id;

      // Upload e adicionar itens
      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        const formData = new FormData();
        formData.append('image', item.file);

        const uploadRes = await uploadImage(formData);
        const imageUrl = `http://localhost:4000${uploadRes.data.imageUrl}`;

        await addThemeItem(themeId, {
          image_url: imageUrl,
          name: item.name,
          order_index: i
        });

        toast.info(`Processando ${i + 1}/${items.length}...`);
      }

      toast.success('🎉 Tema criado com sucesso!');
      navigate('/themes');
    } catch (error) {
      console.error('Erro ao criar tema:', error);
      toast.error('Erro ao criar tema');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="create-theme-page">
      <div className="container">
        <header className="pokemon-header">
          <h1>🎨 Criar Novo Tema</h1>
          <button className="back-button" onClick={() => navigate('/themes')}>
            ← Voltar
          </button>
        </header>

        <div className="steps-indicator">
          <div className={`step ${step >= 1 ? 'active' : ''}`}>1. Informações</div>
          <div className={`step ${step >= 2 ? 'active' : ''}`}>2. Imagens</div>
          <div className={`step ${step >= 3 ? 'active' : ''}`}>3. Finalizar</div>
        </div>

        {step === 1 && (
          <div className="pokemon-card fade-in">
            <h2>Informações do Tema</h2>

            <div className="form-group">
              <label>Nome do Tema *</label>
              <input
                type="text"
                className="form-input"
                value={themeName}
                onChange={e => setThemeName(e.target.value)}
                placeholder="Ex: Cavaleiros do Zodíaco"
                maxLength={100}
              />
            </div>

            <div className="form-group">
              <label>Descrição (opcional)</label>
              <textarea
                className="form-input"
                value={themeDescription}
                onChange={e => setThemeDescription(e.target.value)}
                placeholder="Descreva seu tema..."
                rows={3}
                maxLength={500}
              />
            </div>

            <div className="form-group">
              <label>Tipo de Marcador</label>
              <div className="marker-type-options">
                <label className={`marker-option ${markerType === 'emoji' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    value="emoji"
                    checked={markerType === 'emoji'}
                    onChange={e => setMarkerType(e.target.value)}
                  />
                  <span>Emoji</span>
                </label>
                <label className={`marker-option ${markerType === 'image' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    value="image"
                    checked={markerType === 'image'}
                    onChange={e => setMarkerType(e.target.value)}
                  />
                  <span>Imagem</span>
                </label>
              </div>
            </div>

            {markerType === 'emoji' ? (
              <div className="form-group">
                <label>Emoji Marcador</label>
                <input
                  type="text"
                  className="form-input emoji-input"
                  value={markerEmoji}
                  onChange={e => setMarkerEmoji(e.target.value)}
                  placeholder="⭐"
                  maxLength={2}
                />
                <p className="helper-text">Digite ou cole um emoji</p>
              </div>
            ) : (
              <div className="form-group">
                <label>Imagem Marcadora</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMarkerImageSelect}
                  className="file-input"
                />
                <p className="helper-text">Será exibida sobre os itens marcados</p>
              </div>
            )}

            <button className="pokemon-button yellow" onClick={() => setStep(2)}>
              Próximo →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="pokemon-card fade-in">
            <h2>Adicionar Imagens da Cartela</h2>
            <p className="info-text">
              Você precisa adicionar pelo menos 24 imagens. Atual: {items.length}/24
            </p>

            <div className="image-upload-section">
              <div className="upload-area">
                <h3>Selecionar e Recortar Imagem</h3>

                <div className="form-group">
                  <label>Nome do Item</label>
                  <input
                    type="text"
                    className="form-input"
                    value={currentImageName}
                    onChange={e => setCurrentImageName(e.target.value)}
                    placeholder="Ex: Seiya de Pégaso"
                    maxLength={50}
                  />
                </div>

                <div className="form-group">
                  <label>Selecionar Imagem</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="file-input"
                  />
                </div>

                {currentImageSrc && (
                  <div className="crop-container">
                    <h4>Recortar Imagem (opcional)</h4>
                    <ReactCrop
                      crop={crop}
                      onChange={(c) => setCrop(c)}
                      onComplete={(c) => setCompletedCrop(c)}
                      aspect={1}
                    >
                      <img
                        ref={imgRef}
                        src={currentImageSrc}
                        alt="Crop preview"
                        style={{ maxWidth: '100%' }}
                      />
                    </ReactCrop>
                  </div>
                )}

                <button
                  className="pokemon-button yellow"
                  onClick={handleAddItem}
                  disabled={!currentImageFile || !currentImageName.trim()}
                >
                  ➕ Adicionar Item
                </button>
              </div>

              <div className="items-preview">
                <h3>Itens Adicionados ({items.length})</h3>
                <div className="items-grid">
                  {items.map((item, index) => (
                    <div key={index} className="item-preview">
                      <img src={item.preview} alt={item.name} />
                      <p>{item.name}</p>
                      <button
                        className="remove-button"
                        onClick={() => handleRemoveItem(index)}
                      >
                        ✖
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="step-buttons">
              <button className="pokemon-button" onClick={() => setStep(1)}>
                ← Voltar
              </button>
              <button
                className="pokemon-button yellow"
                onClick={() => setStep(3)}
                disabled={items.length < 24}
              >
                Próximo →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="pokemon-card fade-in">
            <h2>Revisão e Finalização</h2>

            <div className="review-section">
              <h3>Detalhes do Tema</h3>
              <div className="review-item">
                <strong>Nome:</strong> {themeName}
              </div>
              {themeDescription && (
                <div className="review-item">
                  <strong>Descrição:</strong> {themeDescription}
                </div>
              )}
              <div className="review-item">
                <strong>Marcador:</strong>{' '}
                {markerType === 'emoji' ? markerEmoji : '(Imagem personalizada)'}
              </div>
              <div className="review-item">
                <strong>Total de Itens:</strong> {items.length}
              </div>
            </div>

            <div className="step-buttons">
              <button className="pokemon-button" onClick={() => setStep(2)}>
                ← Voltar
              </button>
              <button
                className="pokemon-button yellow"
                onClick={handleCreateTheme}
                disabled={saving}
              >
                {saving ? 'Salvando...' : '✅ Criar Tema'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateTheme;
