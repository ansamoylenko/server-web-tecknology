#!/bin/bash
# Деплой задания на сервер: ./deploy.sh <имя> <порт> <папка>
# Приложение будет доступно по https://<имя>.194-226-122-184.sslip.io/
set -euo pipefail

NAME=$1
PORT=$2
SRC=$3
HOST=root@194.226.122.184
DOMAIN="$NAME.194-226-122-184.sslip.io"

ssh $HOST "mkdir -p /srv/$NAME"
rsync -a --delete --exclude node_modules --exclude .cache --exclude README.md --exclude .env "$SRC/" $HOST:/srv/$NAME/

ssh $HOST bash -s <<EOF
set -e
cd /srv/$NAME
[ -f package.json ] && npm install --omit=dev --silent
chown -R www-data:www-data /srv/$NAME

cat > /etc/systemd/system/$NAME.service <<UNIT
[Unit]
Description=SWT $NAME
After=network.target

[Service]
WorkingDirectory=/srv/$NAME
ExecStart=/usr/bin/node /srv/$NAME/${ENTRY:-server.js}
Environment=PORT=$PORT
EnvironmentFile=-/srv/$NAME/.env
Restart=always
User=www-data

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable $NAME >/dev/null 2>&1
systemctl restart $NAME

if [ ! -f /etc/nginx/sites-available/$NAME ]; then
  cat > /etc/nginx/sites-available/$NAME <<NGINX
server {
    listen 80;
    server_name $DOMAIN;
    client_max_body_size 20m;
    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_set_header Host \\\$host;
        proxy_set_header X-Forwarded-Proto \\\$scheme;
    }
}
NGINX
  ln -sf /etc/nginx/sites-available/$NAME /etc/nginx/sites-enabled/$NAME
  nginx -t -q && systemctl reload nginx
  certbot --nginx -d $DOMAIN --non-interactive --agree-tos --register-unsafely-without-email --redirect -q
fi
EOF

echo "https://$DOMAIN/"
