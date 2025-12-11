import React, { useEffect, useState } from "react";
import { BrowserProvider, Contract } from "ethers";
import nftAbi from "./NFT.json";

const NFTGallery = () => {
  const [nfts, setNfts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const contractAddress = import.meta.env.VITE_NFT_CONTRACT;

  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      loadNFTs();
    } else {
      console.error("MetaMask not detected!");
    }
  }, []);

  useEffect(() => {
    if (!search) {
      setFiltered(nfts);
    } else {
      const s = search.toLowerCase();
      setFiltered(
        nfts.filter(
          (n) =>
            n.name.toLowerCase().includes(s) ||
            n.program.toLowerCase().includes(s) ||
            n.grade.toLowerCase().includes(s)
        )
      );
    }
  }, [search, nfts]);

  const loadNFTs = async () => {
    try {
      setLoading(true);

      // Correct ethers v6 provider
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const contract = new Contract(contractAddress, nftAbi, signer);

      // Read total minted tokens
      const total = await contract.nextTokenId();
      const items = [];

      for (let i = 0; i < Number(total); i++) {
        try {
          const tokenURI = await contract.tokenURI(i);

          // Convert ipfs:// → https://gateway.ipfs.io/ipfs/
          const httpURL = tokenURI.replace(
            "ipfs://",
            "https://gateway.pinata.cloud/ipfs/"
          );

          const meta = await fetch(httpURL).then((r) => r.json());

          items.push({
            tokenId: i,
            name: meta.name || `NFT #${i}`,
            program: meta.program || "",
            grade: meta.grade || "",
            image: meta.image?.replace(
              "ipfs://",
              "https://gateway.pinata.cloud/ipfs/"
            ),
          });
        } catch (err) {
          console.error(`Error loading token ${i}:`, err);
        }
      }

      setNfts(items);
      setFiltered(items);
      setLoading(false);
    } catch (err) {
      console.error("Error loading NFTs:", err);
      setLoading(false);
    }
  };

    return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-10 text-white">
        <div className="max-w-6xl mx-auto">

        <h1 className="text-4xl font-extrabold mb-6 text-center drop-shadow-lg">
            NFT Gallery
        </h1>

        {/* Search */}
        <div className="mb-8">
            <input
            type="text"
            placeholder="Search NFTs by name, program, or grade..."
            className="w-full p-3 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/70 backdrop-blur-lg focus:outline-none focus:ring-2 focus:ring-white/40 transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            />
        </div>

        {loading ? (
            <p className="text-center text-lg">Loading NFTs...</p>
        ) : filtered.length === 0 ? (
            <p className="text-center text-lg">No NFTs found.</p>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filtered.map((nft) => (
                <div
                key={nft.tokenId}
                className="bg-white/10 backdrop-blur-lg rounded-2xl overflow-hidden shadow-xl border border-white/20 hover:scale-[1.03] hover:shadow-2xl transition transform"
                >
                <img
                    src={nft.image}
                    alt={nft.name}
                    className="w-full h-56 object-cover"
                />

                <div className="p-4">
                    <h2 className="text-xl font-bold mb-2">{nft.name}</h2>

                    <p className="text-sm opacity-80">
                    <strong>Program:</strong> {nft.program}
                    </p>
                    <p className="text-sm opacity-80">
                    <strong>Grade:</strong> {nft.grade}
                    </p>
                </div>
                </div>
            ))}
            </div>
        )}
        </div>
    </div>
    );
};

export default NFTGallery;
