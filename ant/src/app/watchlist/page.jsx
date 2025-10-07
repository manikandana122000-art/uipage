'use client';
import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, message } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('watchlist')) || [];
    setWatchlist(saved);
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => (window.location.href = '/')}
        style={{ marginBottom: 20 }}
      >
        Back to Gallery
      </Button>
      <h1 style={{ textAlign: 'center' }}>❤️ My Watchlist</h1>
      {watchlist.length === 0 ? (
        <p style={{ textAlign: 'center' }}>No images in your watchlist yet.</p>
      ) : (
        <Row gutter={[16, 16]}>
          {watchlist.map((photo, index) => (
            <Col key={photo.id} xs={24} sm={12} md={8} lg={6}>
              <Card
                hoverable
                cover={
                  <img
                    src={photo.download_url}
                    alt={photo.author}
                    style={{
                      width: '100%',
                      height: 200,
                      objectFit: 'cover',
                      borderRadius: 8,
                    }}
                  />
                }
              >
                <Card.Meta
                  title={`Image ${index + 1}`}
                  description={photo.author || 'Unknown Author'}
                />
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
