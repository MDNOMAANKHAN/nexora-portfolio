use axum::{routing::get, Json, Router};
use serde::Serialize;
use std::{env, net::SocketAddr};
use tower_http::{cors::CorsLayer, trace::TraceLayer};
use tracing_subscriber::EnvFilter;

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
    service: &'static str,
}

async fn health() -> Json<HealthResponse> {
    Json(HealthResponse {
        status: "ok",
        service: "nexora-api",
    })
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")))
        .init();

    let allowed_origin = env::var("NEXORA_ALLOWED_ORIGIN")
        .unwrap_or_else(|_| "http://localhost:5173".to_string());
    let origin = allowed_origin.parse().expect("NEXORA_ALLOWED_ORIGIN must be a valid header value");

    let app = Router::new()
        .route("/health", get(health))
        .layer(CorsLayer::new().allow_origin(origin))
        .layer(TraceLayer::new_for_http());

    let address: SocketAddr = env::var("NEXORA_API_ADDR")
        .unwrap_or_else(|_| "127.0.0.1:8080".to_string())
        .parse()
        .expect("NEXORA_API_ADDR must be a valid socket address");

    let listener = tokio::net::TcpListener::bind(address)
        .await
        .expect("failed to bind API listener");

    tracing::info!(%address, "Nexora API listening");
    axum::serve(listener, app)
        .await
        .expect("API server failed");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn health_reports_ok() {
        let response = health().await;
        assert_eq!(response.0.status, "ok");
        assert_eq!(response.0.service, "nexora-api");
    }
}
