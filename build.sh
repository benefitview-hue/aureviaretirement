#!/bin/sh
# Packages the theme as dist/aurevia.zip, ready for Appearance > Themes > Add New > Upload.
set -e
cd "$(dirname "$0")"
node --test
mkdir -p dist
rm -f dist/aurevia.zip
cd theme && zip -qr ../dist/aurevia.zip aurevia
echo "Built dist/aurevia.zip"
