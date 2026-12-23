FROM python:3.12-slim
WORKDIR /site
COPY index.html fde-lab-logo.png ./
EXPOSE 8000
CMD ["python3","-m","http.server","8000","--bind","0.0.0.0"]
