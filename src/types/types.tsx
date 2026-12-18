export type Show = {
    ano: string;
    id: number;
    images?: string[];
    individual: boolean;
    local: string;
    texto: string;
    titulo: string;
    slug: string;
};

export type Residency = {
    id: number;
    ano: string;
    imagens?: Image[];
    local: string;
    texto: string;
    titulo: string;
    instituicao: string;
    slug: string;
};

export type ResearchProps = {
    id: number;
    data: string;
    imagem?: Image;
    texto: string;
    titulo: string;
    autora: string;
};

export type Image = {
    id?: number;
    imageURL: string;
    legenda?: string;
    conteudo?: string;
    destaque: boolean;
};

export type Artist = {
    id: number;
    name: string;
    description: string;
    date: string;
};

export type Obra = {
    id: number;
    titulo: string;
    ano: string;
    tecnica: string;
    disponivel: boolean;
    imagem: Image;
    image?: number | null;
    dimensoes: string;
    ordem: number;
}

export type Novidade = {
    id: number;
    titulo: string;
    imagem: Image;
    image?: number | null;
    data: string;
    texto: string;
    image_label: string;
}

export type Newsletter = {
    id: number;
    titulo: string;
    novidades: Novidade[];
    links: string[];
}

export type Projects = {
    id: number;
    titulo: string;
    descricao: string;
    ano?: string;
    tecnica: string;
    local?: string;
    imagens: Image[];
}

// Rows as the admin reads them; the public pages use Show.
export type Exhibition = {
    id: number;
    titulo: string;
    ano: string;
    local: string;
    texto: string;
    individual: boolean;
    slug: string;
};

export type ExhibitionImage = {
    id: number;
    exposicao_id: number;
    imagem_id: number;
    ordem: number | null;
};

// A residencia as the admin reads it: imagens come joined, writes send their ids.
export type ResidencyRow = {
    id: number;
    ano: string;
    local: string;
    texto: string;
    titulo: string;
    instituicao: string | null;
    slug: string | null;
    imagens: { id: number; imageURL: string }[];
};

// A project as the admin reads it: imagens come joined, writes send their ids.
export type ProjectRow = {
    id: number;
    titulo: string | null;
    descricao: string;
    ano: string;
    tecnica: string | null;
    local: string | null;
    imagens: { id: number; imageURL: string }[];
};
