FROM python:3.12-slim
WORKDIR /site
COPY index.html sha256.min.js LICENSE.txt ./
USER 65534
EXPOSE 8000
CMD ["python","-m","http.server","8000","--bind","0.0.0.0"]
