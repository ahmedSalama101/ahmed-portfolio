FROM rust:1-slim AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs && echo "" > src/lib.rs && cargo build --release && rm -rf src
COPY src ./src
RUN touch src/main.rs src/lib.rs && cargo build --release

FROM debian:bookworm-slim
RUN useradd --system --uid 10001 app && mkdir /data && chown app /data
COPY --from=build /app/target/release/portfolio-api /usr/local/bin/portfolio-api
USER app
ENV PORT=8080 INBOX_FILE=/data/inbox.jsonl
EXPOSE 8080
CMD ["portfolio-api"]
