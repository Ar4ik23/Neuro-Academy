import os
import subprocess
import sys

def install(package):
    print(f"Installing {package}...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", package])

try:
    import fitz  # PyMuPDF
except ImportError:
    install("pymupdf")
    import fitz

def convert_pdf_to_images(pdf_path, output_folder):
    if not os.path.exists(pdf_path):
        print(f"Error: {pdf_path} not found.")
        return

    if not os.path.exists(output_folder):
        os.makedirs(output_folder)
        print(f"Created folder: {output_folder}")

    doc = fitz.open(pdf_path)
    print(f"Converting {pdf_path} ({len(doc)} pages)...")
    
    image_paths = []
    for i in range(len(doc)):
        page = doc.load_page(i)
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))  # High quality
        img_name = f"p{i+1}.jpg"
        img_path = os.path.join(output_folder, img_name)
        pix.save(img_path)
        image_paths.append(img_name)
        if (i+1) % 5 == 0:
            print(f"  Processed {i+1}/{len(doc)} pages...")

    print(f"Successfully converted {pdf_path} to {len(doc)} images in {output_folder}")
    doc.close()
    return image_paths

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    webapp_dir = os.path.join(base_dir, "webapp")
    
    # 1. Lesson 1
    pdf1 = os.path.join(webapp_dir, "Neuro-Academy.pdf")
    out1 = os.path.join(webapp_dir, "assets", "pres", "lesson1")
    convert_pdf_to_images(pdf1, out1)
    
    # 2. Lesson 2
    pdf2 = os.path.join(webapp_dir, "presentation-lesson2.pdf")
    out2 = os.path.join(webapp_dir, "assets", "pres", "lesson2")
    convert_pdf_to_images(pdf2, out2)

    print("\n" + "="*50)
    print("DONE! All PDF pages have been converted to images.")
    print("Now restart the mini app or refresh the page.")
    print("="*50)
