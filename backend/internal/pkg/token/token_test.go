package token

import (
	"encoding/base64"
	"strings"
	"testing"
)

func mustKey() []byte {
	k := make([]byte, KeySize)
	for i := range k {
		k[i] = byte(i)
	}
	return k
}

func TestIssueLengthAndRoundtrip(t *testing.T) {
	plain, key, err := Issue()
	if err != nil {
		t.Fatal(err)
	}
	if len(plain) != TokenLength {
		t.Fatalf("token len = %d, want %d", len(plain), TokenLength)
	}
	got, err := Parse(plain)
	if err != nil {
		t.Fatal(err)
	}
	if string(got) != string(key) {
		t.Fatal("roundtrip key mismatch")
	}
	plain2, _, _ := Issue()
	if plain2 == plain {
		t.Fatal("two issued tokens must differ")
	}
}

func TestParseRejectsNonCanonical(t *testing.T) {
	key := mustKey()
	valid := base64.RawURLEncoding.EncodeToString(key)
	bad := []string{
		"",
		valid[:42],                    // short
		valid + "A",                   // long
		valid + "=",                   // padding
		strings.Repeat("A", 42),       // 31 bytes
		strings.Repeat("A", 44),       // 33 bytes
		valid[:10] + "+" + valid[11:], // non-url alphabet
		valid[:10] + "/" + valid[11:],
		valid[:10] + " " + valid[11:],
		"****" + valid[4:], // мусор в base64
	}
	// Неканонический последний символ: 32 байта = 43 символа, последние
	// 2 бита последнего char должны быть нулевыми.
	nonCanon := []byte(valid)
	nonCanon[42] = 'B'
	if base64.RawURLEncoding.EncodeToString(key) == string(nonCanon) {
		nonCanon[42] = 'C'
	}
	bad = append(bad, string(nonCanon))
	for _, s := range bad {
		if _, err := Parse(s); err == nil {
			t.Errorf("Parse(%q) должен отклонять", s)
		}
	}
}

func TestDerivationDomainSeparation(t *testing.T) {
	key := mustKey()
	if UserID(key) == VerifierHex(key) {
		t.Fatal("user_id и верификатор не должны совпадать")
	}
	if len(UserID(key)) != 64 || len(VerifierHex(key)) != 64 {
		t.Fatalf("hex lengths: %d/%d", len(UserID(key)), len(VerifierHex(key)))
	}
	other := make([]byte, KeySize)
	if UserID(key) == UserID(other) {
		t.Fatal("разные ключи должны давать разные user_id")
	}
}
