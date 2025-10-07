'use client';
import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Button,
  Tooltip,
  Space,
  Modal,
  FloatButton,
  Checkbox,
  message,
  Select,
} from 'antd';
import {
  DownloadOutlined,
  ShareAltOutlined,
  DeleteOutlined,
  RotateRightOutlined,
  PrinterOutlined,
  HeartOutlined,
  HeartFilled,
  ArrowUpOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import data from './data/data.json';
import 'react-lazy-load-image-component/src/effects/blur.css';
import 'antd/dist/reset.css';

const { Option } = Select;

export default function PhotoAlbum() {
  const [photos, setPhotos] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [watchlist, setWatchlist] = useState([]);
  const [modalPhoto, setModalPhoto] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filterAuthor, setFilterAuthor] = useState('All');

  useEffect(() => setPhotos(data), []);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('watchlist')) || [];
    setWatchlist(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  const toggleSelect = (id) => {
    const newSelected = new Set(selected);
    newSelected.has(id) ? newSelected.delete(id) : newSelected.add(id);
    setSelected(newSelected);
  };

  const toggleWatchlist = (photo) => {
    const exists = watchlist.some((p) => p.id === photo.id);
    const updated = exists
      ? watchlist.filter((p) => p.id !== photo.id)
      : [...watchlist, photo];
    setWatchlist(updated);
    message.success(exists ? 'Removed from Watchlist' : 'Added to Watchlist ❤️');
  };

  const handleDownload = async (url, filename = 'image.jpg') => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      saveAs(blob, filename);
      message.success('Image downloaded!');
    } catch {
      message.error('Download failed.');
    }
  };

  const handleShare = async (url) => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Photo', url });
      } else {
        navigator.clipboard.writeText(url);
        message.info('Link copied to clipboard!');
      }
    } catch {
      message.error('Share failed.');
    }
  };

  const handlePrint = (url) => {
    const w = window.open('', '_blank');
    w.document.write(`
      <html><head><title>Print</title></head>
      <body><img src="${url}" style="max-width:100%" onload="window.print();window.close();" /></body></html>
    `);
    w.document.close();
  };

  const handleBulkDownload = async () => {
    if (!selected.size) return message.warning('Select images first');
    const zip = new JSZip();
    setLoading(true);
    for (const id of selected) {
      const photo = photos.find((p) => p.id === id);
      const response = await fetch(photo.download_url);
      const blob = await response.blob();
      zip.file(`photo-${photo.id}.jpg`, blob);
    }
    const blobZip = await zip.generateAsync({ type: 'blob' });
    saveAs(blobZip, 'photos.zip');
    setLoading(false);
    message.success('Downloaded selected images as ZIP!');
  };

  const handleDeleteSelected = () => {
    if (!selected.size) return message.warning('Select images to delete');
    setPhotos((prev) => prev.filter((p) => !selected.has(p.id)));
    setSelected(new Set());
    message.success('Selected images deleted!');
  };

  const openModal = (photo) => {
    setRotation(0);
    setModalPhoto(photo);
  };

  const rotateImage = () => setRotation((r) => (r + 90) % 360);

  const filteredPhotos =
    filterAuthor === 'All'
      ? photos
      : photos.filter((p) => p.author === filterAuthor);

  const authors = ['All', ...new Set(photos.map((p) => p.author))];

  const showNextPhoto = () => {
    if (!modalPhoto) return;
    const currentIndex = filteredPhotos.findIndex(
      (p) => p.id === modalPhoto.id
    );
    const nextIndex = (currentIndex + 1) % filteredPhotos.length;
    setRotation(0);
    setModalPhoto(filteredPhotos[nextIndex]);
  };

  const showPrevPhoto = () => {
    if (!modalPhoto) return;
    const currentIndex = filteredPhotos.findIndex(
      (p) => p.id === modalPhoto.id
    );
    const prevIndex =
      (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length;
    setRotation(0);
    setModalPhoto(filteredPhotos[prevIndex]);
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (!modalPhoto) return;
      if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        handleDownload(modalPhoto.download_url, `photo-${modalPhoto.id}.jpg`);
      } else if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleShare(modalPhoto.download_url);
      } else if (e.key === 'ArrowRight') {
        showNextPhoto();
      } else if (e.key === 'ArrowLeft') {
        showPrevPhoto();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalPhoto]);

  return (
    <div style={{ padding: 20 }}>
      <h1 style={{ textAlign: 'center' }}>📸 Photo Album</h1>

      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <Select
          value={filterAuthor}
          onChange={setFilterAuthor}
          style={{ width: 200 }}
        >
          {authors.map((a) => (
            <Option key={a} value={a}>
              {a}
            </Option>
          ))}
        </Select>
      </div>

      <div style={{ textAlign: 'center', marginBottom: 10 }}>
        <Space>
          <Button onClick={handleBulkDownload} loading={loading}>
            Download Selected (ZIP)
          </Button>
          <Button onClick={handleDeleteSelected} danger>
            Delete Selected
          </Button>
          <Button
            type="primary"
            onClick={() => (window.location.href = '/watchlist')}
          >
            View Watchlist ❤️
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        {filteredPhotos.map((photo, index) => (
          <Col key={photo.id} xs={24} sm={12} md={8} lg={6}>
            <Card
              hoverable
              cover={
                <div style={{ position: 'relative' }}>
                  <LazyLoadImage
                    src={photo.download_url}
                    alt={photo.author}
                    effect="blur"
                    style={{
                      width: '100%',
                      height: 200,
                      objectFit: 'cover',
                      borderRadius: 8,
                    }}
                    onClick={() => openModal(photo)}
                  />
                  <Tooltip title="Add to Watchlist">
                    <Button
                      shape="circle"
                      size="small"
                      icon={
                        watchlist.some((p) => p.id === photo.id) ? (
                          <HeartFilled style={{ color: 'red' }} />
                        ) : (
                          <HeartOutlined style={{ color: 'white' }} />
                        )
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWatchlist(photo);
                      }}
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        background: 'rgba(0,0,0,0.4)',
                        border: 'none',
                      }}
                    />
                  </Tooltip>
                  <Checkbox
                    checked={selected.has(photo.id)}
                    onChange={() => toggleSelect(photo.id)}
                    style={{
                      position: 'absolute',
                      bottom: 8,
                      left: 8,
                      transform: 'scale(1.3)',
                    }}
                  />
                </div>
              }
            >
              <Card.Meta
                title={`${photo.author} — Image ${index + 1}`}
                description={
                  watchlist.some((p) => p.id === photo.id)
                    ? '❤️ In Watchlist'
                    : ''
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      <FloatButton
        icon={<ArrowUpOutlined />}
        tooltip="Go to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <Modal
        open={!!modalPhoto}
        onCancel={() => setModalPhoto(null)}
        footer={null}
        width={800}
      >
        {modalPhoto && (
          <div style={{ textAlign: 'center' }}>
            <img
              src={modalPhoto.download_url}
              alt={modalPhoto.author}
              style={{
                maxWidth: '100%',
                transform: `rotate(${rotation}deg)`,
                transition: 'transform 0.3s',
              }}
            />
            <h3 style={{ marginTop: 10 }}>{modalPhoto.author}</h3>
            <Space style={{ marginTop: 10 }}>
              <Button icon={<LeftOutlined />} onClick={showPrevPhoto}>
                Previous
              </Button>
              <Button icon={<RightOutlined />} onClick={showNextPhoto}>
                Next
              </Button>
            </Space>
            <Space style={{ marginTop: 10 }}>
              <Button icon={<RotateRightOutlined />} onClick={rotateImage}>
                Rotate
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={() =>
                  handleDownload(modalPhoto.download_url, `photo-${modalPhoto.id}.jpg`)
                }
              >
                Download (Ctrl+D)
              </Button>
              <Button
                icon={<ShareAltOutlined />}
                onClick={() => handleShare(modalPhoto.download_url)}
              >
                Share (Ctrl+S)
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handlePrint(modalPhoto.download_url)}
              >
                Print
              </Button>
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={() => {
                  setPhotos((prev) => prev.filter((p) => p.id !== modalPhoto.id));
                  setModalPhoto(null);
                  message.success('Image deleted');
                }}
              >
                Delete
              </Button>
            </Space>
          </div>
        )}
      </Modal>
    </div>
  );
}
